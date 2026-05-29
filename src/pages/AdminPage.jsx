import { useState } from 'react';
import { Activity, Edit3, Eye, FileText, Plus, Save, ShieldCheck, Trash2, Users, X } from 'lucide-react';
import { HealthTable } from '../components/HealthTable.jsx';
import { StatCard } from '../components/StatCard.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { formatDate } from '../services/healthUtils.js';

const emptyArticleForm = {
  title: '',
  category: '',
  excerpt: '',
  content: '',
  image_url: '',
  is_published: true
};

const getArticleStatus = (article) => (article.is_published === true || article.is_published === 1 ? 'Terbit' : 'Draft');

const toArticleForm = (article) => ({
  title: article.title || '',
  category: article.category || '',
  excerpt: article.excerpt || '',
  content: article.content || '',
  image_url: article.image_url || '',
  is_published: article.is_published === true || article.is_published === 1
});

const roleLabels = {
  admin: 'Admin',
  user: 'Pengguna'
};

export function AdminPage({
  records,
  articles,
  adminSummary,
  adminUsers,
  selectedUser,
  selectedUserRecords,
  session,
  onSaveArticle,
  onDeleteArticle,
  onSelectUser,
  onUpdateUserRole,
  onDeleteUser
}) {
  const [articleForm, setArticleForm] = useState(emptyArticleForm);
  const [editingArticleId, setEditingArticleId] = useState(null);
  const [savingArticle, setSavingArticle] = useState(false);
  const [deletingArticleId, setDeletingArticleId] = useState(null);
  const [articleError, setArticleError] = useState('');
  const [userActionId, setUserActionId] = useState(null);
  const [userError, setUserError] = useState('');
  const isAdmin = session.user?.role === 'admin';
  const averageBmi =
    adminSummary?.healthSummary?.average_bmi ??
    (records.length > 0
      ? (records.reduce((sum, record) => sum + Number(record.bmi || 0), 0) / records.length).toFixed(1)
      : '0');
  const totalUsers = adminSummary?.totalUsers ?? '-';
  const totalRecords = adminSummary?.totalRecords ?? records.length;
  const totalArticles = adminSummary?.totalArticles ?? articles.length;

  if (!isAdmin) {
    return (
      <section className="panel empty-state">
        <ShieldCheck size={42} aria-hidden="true" />
        <h2>Admin Dashboard</h2>
        <p>Akses admin diperlukan.</p>
      </section>
    );
  }

  const updateArticleForm = (event) => {
    const { name, value, checked, type } = event.target;
    setArticleForm((form) => ({ ...form, [name]: type === 'checkbox' ? checked : value }));
  };

  const resetArticleForm = () => {
    setArticleForm(emptyArticleForm);
    setEditingArticleId(null);
    setArticleError('');
  };

  const editArticle = (article) => {
    setArticleForm(toArticleForm(article));
    setEditingArticleId(article.id);
    setArticleError('');
  };

  const submitArticle = async (event) => {
    event.preventDefault();
    setSavingArticle(true);
    setArticleError('');

    try {
      await onSaveArticle(articleForm, editingArticleId);
      resetArticleForm();
    } catch (error) {
      setArticleError(error.response?.data?.message || error.message || 'Artikel gagal disimpan.');
    } finally {
      setSavingArticle(false);
    }
  };

  const deleteArticle = async (article) => {
    if (!window.confirm(`Hapus artikel "${article.title}"?`)) return;

    setDeletingArticleId(article.id);
    setArticleError('');

    try {
      await onDeleteArticle(article.id);
      if (editingArticleId === article.id) {
        resetArticleForm();
      }
    } catch (error) {
      setArticleError(error.response?.data?.message || error.message || 'Artikel gagal dihapus.');
    } finally {
      setDeletingArticleId(null);
    }
  };

  const viewUserHistory = async (user) => {
    setUserActionId(user.id);
    setUserError('');

    try {
      await onSelectUser(user);
    } catch (error) {
      setUserError(error.response?.data?.message || error.message || 'Riwayat pengguna gagal dimuat.');
    } finally {
      setUserActionId(null);
    }
  };

  const updateUserRole = async (user, role) => {
    setUserActionId(user.id);
    setUserError('');

    try {
      await onUpdateUserRole(user.id, role);
    } catch (error) {
      setUserError(error.response?.data?.message || error.message || 'Role pengguna gagal diperbarui.');
    } finally {
      setUserActionId(null);
    }
  };

  const deleteUser = async (user) => {
    if (!window.confirm(`Hapus pengguna "${user.name}" beserta riwayat kesehatannya?`)) return;

    setUserActionId(user.id);
    setUserError('');

    try {
      await onDeleteUser(user.id);
    } catch (error) {
      setUserError(error.response?.data?.message || error.message || 'Pengguna gagal dihapus.');
    } finally {
      setUserActionId(null);
    }
  };

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <h2>Admin Dashboard</h2>
          <p>Ringkasan monitoring kesehatan masyarakat dan konten edukasi.</p>
        </div>
      </section>

      <section className="summary-grid">
        <StatCard icon={Users} title="Pengguna" value={totalUsers} helper="Akun terdaftar" tone="blue" />
        <StatCard icon={Activity} title="Catatan" value={totalRecords} helper="Data kesehatan" tone="green" />
        <StatCard icon={FileText} title="Artikel" value={totalArticles} helper="Konten edukasi" tone="slate" />
        <StatCard icon={ShieldCheck} title="Rata-rata BMI" value={averageBmi} helper="Semua catatan" tone="red" />
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Pengguna dan Pasien</h2>
            <p>Role, akun, dan riwayat kesehatan masing-masing pengguna</p>
          </div>
        </div>

        {userError && <div className="alert danger">{userError}</div>}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Pengguna</th>
                <th>Role</th>
                <th>Riwayat</th>
                <th>Terakhir</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {adminUsers.map((user) => {
                const isCurrentSession = Number(user.id) === Number(session.user?.id);
                const isBusy = userActionId === user.id;

                return (
                  <tr key={user.id}>
                    <td>
                      <span className="table-user">{user.name}</span>
                      <span className="table-muted">{user.email}</span>
                    </td>
                    <td>
                      <select
                        className="role-select"
                        value={user.role}
                        onChange={(event) => updateUserRole(user, event.target.value)}
                        disabled={isCurrentSession || isBusy}
                        title={isCurrentSession ? 'Role sesi aktif tidak bisa diubah di sini' : 'Ubah role pengguna'}
                      >
                        <option value="user">Pengguna</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td>{Number(user.total_records || 0)} catatan</td>
                    <td>{user.latest_recorded_at ? formatDate(user.latest_recorded_at) : '-'}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="icon-button"
                          type="button"
                          onClick={() => viewUserHistory(user)}
                          title="Lihat riwayat"
                          disabled={isBusy}
                        >
                          <Eye size={17} aria-hidden="true" />
                        </button>
                        <button
                          className="icon-button danger-icon"
                          type="button"
                          onClick={() => deleteUser(user)}
                          title={isCurrentSession ? 'Akun sesi aktif tidak bisa dihapus' : 'Hapus pengguna'}
                          disabled={isCurrentSession || isBusy}
                        >
                          <Trash2 size={17} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {selectedUser && (
        <section className="panel">
          <div className="section-heading">
            <div>
              <h2>Riwayat {selectedUser.name}</h2>
              <p>{roleLabels[selectedUser.role] || 'Pengguna'} - {selectedUser.email}</p>
            </div>
          </div>
          {selectedUserRecords.length === 0 ? (
            <div className="empty-list">Belum ada riwayat kesehatan untuk pengguna ini.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>BMI</th>
                    <th>Tekanan Darah</th>
                    <th>Jantung</th>
                    <th>Gula</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedUserRecords.map((record) => (
                    <tr key={record.id}>
                      <td>{formatDate(record.recorded_at)}</td>
                      <td>
                        <strong>{record.bmi}</strong>
                        <StatusBadge value={record.bmi_status} />
                      </td>
                      <td>{record.systolic_bp || '-'} / {record.diastolic_bp || '-'}</td>
                      <td>{record.heart_rate || '-'} bpm</td>
                      <td>{record.blood_sugar || '-'} mg/dL</td>
                      <td><StatusBadge value={record.health_signal} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Kelola Artikel</h2>
            <p>Konten edukasi kesehatan</p>
          </div>
          <button className="secondary-button" type="button" onClick={resetArticleForm}>
            <Plus size={17} aria-hidden="true" />
            Artikel baru
          </button>
        </div>

        {articleError && <div className="alert danger">{articleError}</div>}

        <form className="admin-article-form" onSubmit={submitArticle}>
          <label>
            Judul
            <input name="title" required value={articleForm.title} onChange={updateArticleForm} />
          </label>
          <label>
            Kategori
            <input name="category" required value={articleForm.category} onChange={updateArticleForm} />
          </label>
          <label className="wide-field">
            Ringkasan
            <textarea name="excerpt" rows="3" required value={articleForm.excerpt} onChange={updateArticleForm} />
          </label>
          <label className="wide-field">
            Konten
            <textarea name="content" rows="8" required value={articleForm.content} onChange={updateArticleForm} />
          </label>
          <label className="wide-field">
            URL gambar
            <input name="image_url" type="url" value={articleForm.image_url} onChange={updateArticleForm} />
          </label>
          <label className="checkbox-field">
            <input name="is_published" type="checkbox" checked={articleForm.is_published} onChange={updateArticleForm} />
            <span>Terbitkan</span>
          </label>
          <div className="form-actions">
            {editingArticleId && (
              <button className="secondary-button" type="button" onClick={resetArticleForm}>
                <X size={17} aria-hidden="true" />
                Batal
              </button>
            )}
            <button className="primary-button" type="submit" disabled={savingArticle}>
              <Save size={17} aria-hidden="true" />
              {savingArticle ? 'Menyimpan' : editingArticleId ? 'Simpan perubahan' : 'Buat artikel'}
            </button>
          </div>
        </form>

        <div className="admin-article-list">
          {articles.length === 0 ? (
            <div className="empty-list">Belum ada artikel.</div>
          ) : (
            articles.map((article) => (
              <div className="admin-article-row" key={article.id}>
                <div>
                  <strong>{article.title}</strong>
                  <span>{article.category}</span>
                </div>
                <div className="admin-article-actions">
                  <span className={`status-badge ${getArticleStatus(article) === 'Terbit' ? 'good' : 'unknown'}`}>
                    {getArticleStatus(article)}
                  </span>
                  <button className="icon-button" type="button" onClick={() => editArticle(article)} title="Edit artikel">
                    <Edit3 size={17} aria-hidden="true" />
                  </button>
                  <button
                    className="icon-button danger-icon"
                    type="button"
                    onClick={() => deleteArticle(article)}
                    title="Hapus artikel"
                    disabled={deletingArticleId === article.id}
                  >
                    <Trash2 size={17} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <HealthTable records={records} showOwner />
    </div>
  );
}
