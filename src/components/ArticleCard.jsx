import { BookOpen, CalendarDays } from 'lucide-react';
import { formatDate } from '../services/healthUtils.js';

export function ArticleCard({ article, onOpen }) {
  return (
    <button className="article-card article-button" type="button" onClick={() => onOpen(article)}>
      <div className="article-icon">
        <BookOpen size={24} aria-hidden="true" />
      </div>
      <div className="article-content">
        <div className="article-meta">
          <span>{article.category}</span>
          <span>
            <CalendarDays size={14} aria-hidden="true" />
            {formatDate(article.created_at)}
          </span>
        </div>
        <h3>{article.title}</h3>
        <p>{article.excerpt}</p>
      </div>
    </button>
  );
}
