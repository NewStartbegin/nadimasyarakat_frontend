import { useEffect, useMemo, useState } from 'react';
import { Activity, BookOpen, ClipboardList, LayoutDashboard, LogOut, ShieldCheck, X } from 'lucide-react';
import { AdminPage } from './pages/AdminPage.jsx';
import { ArticlesPage } from './pages/ArticlesPage.jsx';
import { AuthPage } from './pages/AuthPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { Header } from './components/Header.jsx';
import { Sidebar } from './components/Sidebar.jsx';
import { mockArticles, mockRecords } from './assets/mockData.js';
import { adminService, articleService, authService, healthService, setAuthToken } from './services/api.js';
import { buildRecordPayload } from './services/healthUtils.js';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'records', label: 'Data Kesehatan', icon: ClipboardList },
  { id: 'articles', label: 'Artikel', icon: BookOpen },
  { id: 'admin', label: 'Admin', icon: ShieldCheck }
];

const isPublishedArticle = (article) => article.is_published === true || article.is_published === 1;

const toArticlePayload = (article) => ({
  title: article.title,
  excerpt: article.excerpt,
  content: article.content,
  category: article.category,
  image_url: article.image_url || '',
  is_published: Boolean(article.is_published)
});

const makeSlug = (title) =>
  title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const demoUsers = [
  {
    id: 1,
    name: 'Admin NadiMasyarakat',
    email: 'admin@nadimasyarakat.id',
    role: 'admin',
    phone: '',
    age: null,
    gender: 'other',
    total_records: 0,
    latest_recorded_at: null
  },
  {
    id: 2,
    name: 'Mahasiswa Demo',
    email: 'demo@nadimasyarakat.id',
    role: 'user',
    phone: '081234567890',
    age: 21,
    gender: 'other',
    total_records: mockRecords.length,
    latest_recorded_at: mockRecords[0]?.recorded_at
  },
  {
    id: 3,
    name: 'Dimas',
    email: 'dimas@gmail.com',
    role: 'user',
    phone: '089123123123',
    age: 33,
    gender: 'male',
    total_records: 0,
    latest_recorded_at: null
  }
];

const readStoredSession = (storage) => {
  try {
    return JSON.parse(storage.getItem('nadi_session'));
  } catch (error) {
    return null;
  }
};

const getStoredSession = () => {
  const session = readStoredSession(localStorage) || readStoredSession(sessionStorage);
  if (session?.token) setAuthToken(session.token);
  return session;
};

const isDemoCredential = ({ email, password }) => {
  const normalizedEmail = email?.trim().toLowerCase();
  return password === 'password' && ['demo@nadimasyarakat.id', 'admin@nadimasyarakat.id'].includes(normalizedEmail);
};

export default function App() {
  const [session, setSession] = useState(getStoredSession);
  const [activePage, setActivePage] = useState('dashboard');
  const [records, setRecords] = useState([]);
  const [articles, setArticles] = useState(mockArticles);
  const [adminUsers, setAdminUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserRecords, setSelectedUserRecords] = useState([]);
  const [adminSummary, setAdminSummary] = useState(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const isAuthenticated = Boolean(session?.token);
  const isAdmin = session?.user?.role === 'admin';
  const isDemoSession = session?.token === 'demo-token' || session?.token === 'demo-admin-token';
  const availableNavItems = useMemo(
    () => navItems.filter((item) => item.id !== 'admin' || isAdmin),
    [isAdmin]
  );

  useEffect(() => {
    if (!isAuthenticated) return;

    if (isAdmin) {
      setActivePage('admin');
      return;
    }

    setActivePage((currentPage) => (currentPage === 'admin' ? 'dashboard' : currentPage));
  }, [isAuthenticated, isAdmin, session?.token]);

  useEffect(() => {
    if (!showLogoutConfirm) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setShowLogoutConfirm(false);
      }
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [showLogoutConfirm]);

  useEffect(() => {
    if (!isAdmin) return;

    setAdminSummary((summary) => {
      if (!summary) return summary;

      const totalArticles = articles.filter(isPublishedArticle).length;
      return summary.totalArticles === totalArticles ? summary : { ...summary, totalArticles };
    });
  }, [articles, isAdmin]);

  const stats = useMemo(() => {
    const latest = records[0];
    const averageBmi =
      records.length > 0
        ? (records.reduce((sum, record) => sum + Number(record.bmi || 0), 0) / records.length).toFixed(1)
        : '0';

    return {
      latest,
      averageBmi,
      totalRecords: records.length,
      goodCount: records.filter((record) => record.health_signal === 'good').length,
      watchCount: records.filter((record) => record.health_signal === 'watch').length,
      attentionCount: records.filter((record) => record.health_signal === 'attention').length
    };
  }, [records]);

  useEffect(() => {
    if (!isAuthenticated) {
      setRecords([]);
      setAdminUsers([]);
      setSelectedUser(null);
      setSelectedUserRecords([]);
      setAdminSummary(null);
      return;
    }

    let ignore = false;

    const loadSessionData = async () => {
      if (isDemoSession) {
        setRecords(mockRecords);
        setArticles(mockArticles);
        setAdminUsers(isAdmin ? demoUsers : []);
        setSelectedUser(null);
        setSelectedUserRecords([]);
        setAdminSummary(
          isAdmin
            ? {
                totalUsers: demoUsers.length,
                totalRecords: mockRecords.length,
                totalArticles: mockArticles.filter(isPublishedArticle).length,
                healthSummary: null,
                recentRecords: mockRecords
              }
            : null
        );
        return;
      }

      try {
        if (session.user?.role === 'admin') {
          const [dashboardResult, recordsResult, articlesResult, usersResult] = await Promise.allSettled([
            adminService.dashboard(),
            adminService.healthRecords({ limit: 1000 }),
            adminService.articles(),
            adminService.users()
          ]);

          if (ignore) return;

          let dashboardData = null;

          if (dashboardResult.status === 'fulfilled') {
            dashboardData = dashboardResult.value.data.data;
          } else {
            console.warn('Dashboard admin gagal dimuat.', dashboardResult.reason?.message);
          }

          if (recordsResult.status === 'fulfilled') {
            setRecords(recordsResult.value.data.data);
          } else {
            console.warn('Data kesehatan admin gagal dimuat.', recordsResult.reason?.message);
          }

          if (articlesResult.status === 'fulfilled') {
            setArticles(articlesResult.value.data.data);
          } else {
            console.warn('Artikel admin gagal dimuat.', articlesResult.reason?.message);
          }

          const usersData = usersResult.status === 'fulfilled' ? usersResult.value.data.data : null;

          if (usersData) {
            setAdminUsers(usersData);
          } else {
            console.warn('Daftar pengguna gagal dimuat.', usersResult.reason?.message);
          }

          // If dashboard did not return totalUsers, fallback to users list length
          if (dashboardData) {
            if ((typeof dashboardData.totalUsers === 'undefined' || dashboardData.totalUsers === null) && usersData) {
              dashboardData.totalUsers = usersData.length;
            }
            setAdminSummary(dashboardData);
          }

          setSelectedUser(null);
          setSelectedUserRecords([]);
          return;
        }

        const [recordsResult, articlesResult] = await Promise.allSettled([
          healthService.list({ limit: 100 }),
          articleService.list()
        ]);

        if (ignore) return;

        setAdminSummary(null);
        setAdminUsers([]);
        setSelectedUser(null);
        setSelectedUserRecords([]);

        if (recordsResult.status === 'fulfilled') {
          setRecords(recordsResult.value.data.data);
        } else {
          console.warn('Data kesehatan gagal dimuat.', recordsResult.reason?.message);
        }

        if (articlesResult.status === 'fulfilled') {
          setArticles(articlesResult.value.data.data);
        } else {
          console.warn('Artikel gagal dimuat.', articlesResult.reason?.message);
        }
      } catch (error) {
        if (!ignore) {
          console.warn('Gagal memuat data API.', error.message);
          setSelectedUser(null);
          setSelectedUserRecords([]);
        }
      }
    };

    loadSessionData();

    return () => {
      ignore = true;
    };
  }, [isAuthenticated, isDemoSession, session?.token, session?.user?.role]);

  const persistSession = (nextSession, remember = true) => {
    setSession(nextSession);
    setActivePage(nextSession.user?.role === 'admin' ? 'admin' : 'dashboard');
    setAuthToken(nextSession.token);

    if (remember) {
      localStorage.setItem('nadi_session', JSON.stringify(nextSession));
      sessionStorage.removeItem('nadi_session');
      return;
    }

    sessionStorage.setItem('nadi_session', JSON.stringify(nextSession));
    localStorage.removeItem('nadi_session');
  };

  const handleLogin = async ({ email, password, remember = true }) => {
    try {
      const response = await authService.login({ email, password });
      persistSession(response.data.data, remember);
      return;
    } catch (error) {
      if (error.response || !isDemoCredential({ email, password })) {
        throw error;
      }

      const demoIsAdmin = email?.trim().toLowerCase() === 'admin@nadimasyarakat.id';
      const token = demoIsAdmin ? 'demo-admin-token' : 'demo-token';
      persistSession({
        token,
        user: {
          id: demoIsAdmin ? 1 : 2,
          name: demoIsAdmin ? 'Admin NadiMasyarakat' : 'Mahasiswa Demo',
          email,
          role: demoIsAdmin ? 'admin' : 'user'
        }
      }, remember);
    }
  };

  const handleRegister = async (payload) => {
    const response = await authService.register(payload);
    persistSession(response.data.data);
  };

  const handleLogoutRequest = () => {
    setShowLogoutConfirm(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('nadi_session');
    sessionStorage.removeItem('nadi_session');
    setAuthToken(null);
    setSession(null);
    setActivePage('dashboard');
    setAdminUsers([]);
    setSelectedUser(null);
    setSelectedUserRecords([]);
    setShowLogoutConfirm(false);
  };

  const handleCreateRecord = async (payload) => {
    const recordPayload = buildRecordPayload(payload);

    if (session.user?.role === 'admin') {
      throw new Error('Admin tidak dapat membuat catatan pasien dari dashboard pengguna.');
    }

    if (!isDemoSession) {
      const response = await healthService.create(recordPayload);
      setRecords((currentRecords) => [response.data.data, ...currentRecords]);
      return response.data.data;
    }

    const localRecord = {
      id: crypto.randomUUID(),
      ...recordPayload,
      recorded_at: recordPayload.recorded_at || new Date().toISOString()
    };

    setRecords((currentRecords) => [localRecord, ...currentRecords]);
    return localRecord;
  };

  const handleSaveArticle = async (payload, articleId) => {
    if (!isAdmin) {
      throw new Error('Akses admin diperlukan untuk mengelola artikel.');
    }

    const articlePayload = toArticlePayload(payload);

    if (!isDemoSession) {
      const response = articleId
        ? await articleService.update(articleId, articlePayload)
        : await articleService.create(articlePayload);

      const savedArticle = response.data.data;
      setArticles((currentArticles) => {
        return articleId
          ? currentArticles.map((article) => (article.id === articleId ? savedArticle : article))
          : [savedArticle, ...currentArticles];
      });
      return savedArticle;
    }

    const localArticle = {
      ...articlePayload,
      id: articleId || crypto.randomUUID(),
      slug: payload.slug || `${makeSlug(articlePayload.title)}-${Date.now().toString(36)}`,
      created_at: payload.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
      author_name: 'Admin NadiMasyarakat'
    };

    setArticles((currentArticles) => {
      return articleId
        ? currentArticles.map((article) => (article.id === articleId ? { ...article, ...localArticle } : article))
        : [localArticle, ...currentArticles];
    });
    return localArticle;
  };

  const handleDeleteArticle = async (articleId) => {
    if (!isAdmin) {
      throw new Error('Akses admin diperlukan untuk mengelola artikel.');
    }

    if (!isDemoSession) {
      await articleService.remove(articleId);
    }

    setArticles((currentArticles) => currentArticles.filter((article) => article.id !== articleId));
  };

  const handleSelectUser = async (user) => {
    if (!isAdmin) {
      throw new Error('Akses admin diperlukan untuk melihat riwayat pengguna.');
    }

    setSelectedUser(user);

    if (isDemoSession) {
      const demoRecords =
        user.email === 'demo@nadimasyarakat.id'
          ? mockRecords.map((record) => ({
              ...record,
              user_id: user.id,
              user_name: user.name,
              user_email: user.email
            }))
          : [];
      setSelectedUserRecords(demoRecords);
      return demoRecords;
    }

    const response = await adminService.userHealthRecords(user.id, { limit: 100 });
    setSelectedUserRecords(response.data.data);
    return response.data.data;
  };

  const handleUpdateUserRole = async (userId, role) => {
    if (!isAdmin) {
      throw new Error('Akses admin diperlukan untuk mengubah role.');
    }

    if (Number(userId) === Number(session.user?.id)) {
      throw new Error('Role akun yang sedang dipakai tidak bisa diubah dari sesi ini.');
    }

    if (!isDemoSession) {
      const response = await adminService.updateUserRole(userId, { role });
      const updatedUser = response.data.data;
      setAdminUsers((users) => users.map((user) => (user.id === userId ? { ...user, ...updatedUser } : user)));
      setSelectedUser((user) => (user?.id === userId ? { ...user, ...updatedUser } : user));
      return updatedUser;
    }

    setAdminUsers((users) => users.map((user) => (user.id === userId ? { ...user, role } : user)));
    setSelectedUser((user) => (user?.id === userId ? { ...user, role } : user));
    return { id: userId, role };
  };

  const handleDeleteUser = async (userId) => {
    if (!isAdmin) {
      throw new Error('Akses admin diperlukan untuk menghapus pengguna.');
    }

    if (Number(userId) === Number(session.user?.id)) {
      throw new Error('Akun yang sedang dipakai tidak bisa dihapus.');
    }

    if (!isDemoSession) {
      await adminService.deleteUser(userId);
    }

    setAdminUsers((users) => users.filter((user) => user.id !== userId));
    setRecords((currentRecords) => currentRecords.filter((record) => record.user_id !== userId));

    if (selectedUser?.id === userId) {
      setSelectedUser(null);
      setSelectedUserRecords([]);
    }
  };

  if (!isAuthenticated) {
    return <AuthPage onLogin={handleLogin} onRegister={handleRegister} />;
  }

  const pageProps = {
    records,
    articles,
    adminSummary,
    adminUsers,
    selectedUser,
    selectedUserRecords,
    stats,
    onCreateRecord: handleCreateRecord,
    onSelectUser: handleSelectUser,
    onUpdateUserRole: handleUpdateUserRole,
    onDeleteUser: handleDeleteUser,
    session
  };

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        brand="NadiMasyarakat"
        items={availableNavItems}
        onNavigate={setActivePage}
      />
      <main className="main-content">
        <Header
          icon={Activity}
          user={session.user}
          onLogout={handleLogoutRequest}
        />
        {activePage === 'dashboard' && <DashboardPage {...pageProps} mode="overview" />}
        {activePage === 'records' && <DashboardPage {...pageProps} mode="records" />}
        {activePage === 'articles' && <ArticlesPage articles={articles} />}
        {activePage === 'admin' && isAdmin && (
          <AdminPage
            records={records}
            articles={articles}
            adminSummary={adminSummary}
            adminUsers={adminUsers}
            selectedUser={selectedUser}
            selectedUserRecords={selectedUserRecords}
            session={session}
            onSaveArticle={handleSaveArticle}
            onDeleteArticle={handleDeleteArticle}
            onSelectUser={handleSelectUser}
            onUpdateUserRole={handleUpdateUserRole}
            onDeleteUser={handleDeleteUser}
          />
        )}
      </main>
      {showLogoutConfirm && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setShowLogoutConfirm(false)}>
          <section
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button className="icon-button dialog-close" type="button" onClick={() => setShowLogoutConfirm(false)} title="Batal">
              <X size={18} aria-hidden="true" />
            </button>
            <div>
              <h2 id="logout-title">Yakin ingin logout?</h2>
              <p>Sesi aktif akan ditutup dari perangkat ini.</p>
            </div>
            <div className="dialog-actions">
              <button className="secondary-button" type="button" onClick={() => setShowLogoutConfirm(false)}>
                Batal
              </button>
              <button className="danger-button" type="button" onClick={handleLogout}>
                <LogOut size={18} aria-hidden="true" />
                Logout
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
