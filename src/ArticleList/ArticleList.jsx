import './ArticleList.css';
import React from 'react';

const API_BASE = 'http://localhost:1337';

const ArticlesList = ({ articles }) => {
  const renderImage = article => {
    if (article.coverImage && article.coverImage.url) {
      return (
        <img
          src={`${API_BASE}${article.coverImage.url}`}
          alt={article.coverImage.alternativeText || article.title}
          className="article__image"
        />
      );
    }
    return <div className="article__placeholder">Нет изображения</div>;
  };

  const renderAuthor = article => {
    if (!article.author) return 'Автор неизвестен';
    return article.author.username || 'Автор';
  };

  return (
    <div className="articles__grid">
      {articles.map(article => (
        <a key={article.id} href={`/article/${article.slug}`} className="article__card">
          <div className="article__image-wrapper">{renderImage(article)}</div>

          <div className="article__content">
            <span className="article__category">{article.category?.name || 'Без категории'}</span>

            <h2 className="article__title">{article.title}</h2>

            <p className="article__excerpt">{article.excerpt}</p>

            <div className="article__meta">
              <span>👤 {renderAuthor(article)}</span>
              <span>👁 {article.views}</span>
            </div>
            <div className="article__meta">
              <span>📅 {new Date(article.publishedAt).toLocaleDateString()}</span>
              <span>⏱ {article.readingTime} мин</span>
            </div>
          </div>
        </a>
      ))}
    </div>
  );
};

export default ArticlesList;
