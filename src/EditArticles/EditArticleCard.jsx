import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './EditArticleCard.css';

const API_BASE = 'http://localhost:1337';

const EditArticleCard = ({ articles, isEditor = false, onDelete, onPublish }) => {
  const navigate = useNavigate();
  const [activeMenuId, setActiveMenuId] = useState(null);

  const toggleMenu = (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveMenuId(activeMenuId === id ? null : id);
  };

  const closeMenu = () => {
    setActiveMenuId(null);
  };

  const handleAction = (action, articleId, e) => {
    e.preventDefault();
    e.stopPropagation();

    if (action === 'delete' && onDelete) {
      onDelete(articleId);
    } else if (action === 'publish' && onPublish) {
      onPublish(articleId);
    } else if (action === 'edit') {
      navigate(`/article/edit/${articleId}`);
    }

    closeMenu();
  };

  const renderImage = article => {
    if (article.coverImage?.data?.attributes?.url) {
      return (
        <img
          src={`${API_BASE}${article.coverImage.data.attributes.url}`}
          alt={article.title}
          className="article__image"
        />
      );
    }
    if (article.coverImage?.url) {
      return (
        <img
          src={`${API_BASE}${article.coverImage.url}`}
          alt={article.title}
          className="article__image"
        />
      );
    }
    return <div className="article__placeholder">Нет изображения</div>;
  };

  const renderAuthor = article => {
    if (article.author?.data?.attributes?.username) {
      return article.author.data.attributes.username;
    }
    if (article.author?.username) {
      return article.author.username;
    }
    return 'Автор неизвестен';
  };

  const isPublished = article => {
    return article.publishedAt && new Date(article.publishedAt) <= new Date();
  };

  const formatDate = dateString => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU');
  };

  return (
    <>
      <div className="articles__grid">
        {articles.map(article => {
          const published = isPublished(article);
          const views = article.views || 0;
          const readingTime =
            article.readingTime || Math.ceil((article.content?.length || 0) / 1200);

          return (
            <div key={article.id} className="article__card-wrapper">
              <div
                className="article__card"
                onClick={() => navigate(`/article/edit/${article.id}`)}
                style={{ cursor: 'pointer' }}
              >
                <div className="article__image-wrapper">{renderImage(article)}</div>

                <div className="article__content">
                  <span className="article__category">
                    {article.category?.data?.attributes?.name ||
                      article.category?.name ||
                      'Без категории'}
                  </span>

                  <h2 className="article__title">{article.title || `Статья #${article.id}`}</h2>

                  <p className="article__excerpt">{article.excerpt || 'Нет описания'}</p>

                  <div className="article__meta">
                    <span>👤 {renderAuthor(article)}</span>
                    {published ? (
                      <span>👁 {views}</span>
                    ) : (
                      <span className="article__unpublished">Не опубликовано</span>
                    )}
                  </div>
                  <div className="article__meta">
                    {published ? (
                      <>
                        <span>📅 {formatDate(article.publishedAt)}</span>
                        <span>⏱ {readingTime} мин</span>
                      </>
                    ) : (
                      <span className="article__unpublished">Не опубликовано</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="article__actions">
                <button
                  className="article__actions-btn"
                  onClick={e => toggleMenu(article.id, e)}
                  aria-label="Действия"
                >
                  ⋮
                </button>

                {activeMenuId === article.id && (
                  <div className="article__actions-menu">
                    <button
                      className="article__action-item"
                      onClick={e => handleAction('edit', article.id, e)}
                    >
                      Редактировать
                    </button>
                    {!published && isEditor && (
                      <button
                        className="article__action-item"
                        onClick={e => handleAction('publish', article.id, e)}
                      >
                        Опубликовать
                      </button>
                    )}
                    <button
                      className="article__action-item article__action-item--delete"
                      onClick={e => handleAction('delete', article.id, e)}
                    >
                      Удалить
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {activeMenuId && <div className="article__menu-overlay" onClick={closeMenu}></div>}
    </>
  );
};

export default EditArticleCard;
