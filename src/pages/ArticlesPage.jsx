import { useMemo, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { ArticleCard } from '../components/ArticleCard.jsx';
import { articleService } from '../services/api.js';
import { formatDate } from '../services/healthUtils.js';

const renderContentLine = (line, index) => {
  const trimmedLine = line.trim();

  if (!trimmedLine) return null;

  if (trimmedLine.startsWith('## ')) {
    return <h3 key={index}>{trimmedLine.replace('## ', '')}</h3>;
  }

  if (trimmedLine.startsWith('- ')) {
    const itemText = trimmedLine.replace('- ', '');
    const urlMatch = itemText.match(/https?:\/\/\S+/);

    if (urlMatch) {
      const url = urlMatch[0];
      const label = itemText.replace(url, '').replace(/:\s*$/, '');

      return (
        <p className="article-bullet article-source" key={index}>
          <span>{label}</span>
          <a href={url} target="_blank" rel="noreferrer">
            <ExternalLink size={14} aria-hidden="true" />
            Sumber
          </a>
        </p>
      );
    }

    return <p className="article-bullet" key={index}>{itemText}</p>;
  }

  return <p key={index}>{trimmedLine}</p>;
};

export function ArticlesPage({ articles }) {
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [loadingArticle, setLoadingArticle] = useState(false);
  const [detailError, setDetailError] = useState('');

  const categories = useMemo(
    () => ['Semua', ...new Set(articles.map((article) => article.category).filter(Boolean))],
    [articles]
  );
  const filteredArticles = useMemo(
    () =>
      selectedCategory === 'Semua'
        ? articles
        : articles.filter((article) => article.category === selectedCategory),
    [articles, selectedCategory]
  );

  const openArticle = async (article) => {
    setSelectedArticle(article);
    setDetailError('');

    if (article.content || !article.slug) return;

    setLoadingArticle(true);

    try {
      const response = await articleService.detail(article.slug);
      setSelectedArticle(response.data.data);
    } catch (error) {
      setDetailError(error.response?.data?.message || 'Detail artikel belum bisa dimuat.');
    } finally {
      setLoadingArticle(false);
    }
  };

  const closeArticle = () => {
    setSelectedArticle(null);
    setDetailError('');
    setLoadingArticle(false);
  };

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <h2>Artikel Edukasi Kesehatan</h2>
          <p>Materi kesehatan masyarakat untuk pencegahan dan kebiasaan hidup sehat.</p>
        </div>
      </section>

      <section className="category-tabs" aria-label="Filter kategori artikel">
        {categories.map((category) => (
          <button
            className={selectedCategory === category ? 'active' : ''}
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </section>

      <section className="article-grid">
        {filteredArticles.map((article) => (
          <ArticleCard key={article.id} article={article} onOpen={openArticle} />
        ))}
      </section>

      {selectedArticle && (
        <div className="modal-backdrop" role="presentation" onMouseDown={closeArticle}>
          <section
            className="article-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="article-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button className="icon-button dialog-close" type="button" onClick={closeArticle} title="Tutup">
              <X size={18} aria-hidden="true" />
            </button>
            <div className="article-dialog-header">
              <span>{selectedArticle.category}</span>
              <h2 id="article-title">{selectedArticle.title}</h2>
              <p>{selectedArticle.excerpt}</p>
              <small>{formatDate(selectedArticle.created_at)}</small>
            </div>
            <div className="article-detail-body">
              {loadingArticle && <p>Memuat detail artikel...</p>}
              {detailError && <p className="form-error">{detailError}</p>}
              {!loadingArticle && !detailError && selectedArticle.content
                ? selectedArticle.content.split('\n').map(renderContentLine)
                : null}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
