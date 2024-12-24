import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import EditArticleCard from '../EditArticles/EditArticleCard';
import './EditorArticlesList.css';

const API_BASE = 'http://localhost:1337';

const EditorArticlesList = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userRole, setUserRole] = useState(null);
  const [pagination, setPagination] = useState(null);

  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const itemsPerPage = 10;

  useEffect(() => {
    checkUserRole();
  }, []);

  useEffect(() => {
    if (userRole === 'Editor') {
      fetchArticles(page);
    }
  }, [userRole, page]);

  const checkUserRole = async () => {
    try {
      const roleResponse = await fetch(`${API_BASE}/api/auth/role`, {
        credentials: 'include',
      });

      if (roleResponse.ok) {
        const roleData = await roleResponse.json();
        setUserRole(roleData.role || null);

        if (roleData.role !== 'Editor') {
          navigate('/profile');
        }
      } else {
        if (roleResponse.status === 403) {
          navigate('/auth');
        } else {
          setError('Не удалось получить данные пользователя');
        }
      }
    } catch (err) {
      console.error('Ошибка:', err);
      setError('Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  };

  const fetchArticles = useCallback(
    async currentPage => {
      try {
        setLoading(true);

        const response = await fetch(
          `${API_BASE}/api/articles/all?populate=coverImage,author,category&pagination[page]=${currentPage}&pagination[pageSize]=${itemsPerPage}`,
          {
            credentials: 'include',
          },
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        console.log('API Response:', result);

        let articlesData = [];
        let total = 0;
        let pageCount = 1;

        if (result.data && result.meta) {
          articlesData = result.data;
          total = result.meta.pagination?.total || result.data.length;
          pageCount = result.meta.pagination?.pageCount || 1;
        } else if (result.data && Array.isArray(result.data)) {
          articlesData = result.data;
          total = result.data.length;
          pageCount = Math.ceil(result.data.length / itemsPerPage);
        } else if (result.articles && Array.isArray(result.articles)) {
          articlesData = result.articles;
          total = result.articles.length;
          pageCount = Math.ceil(result.articles.length / itemsPerPage);
        } else if (Array.isArray(result)) {
          articlesData = result;
          total = result.length;
          pageCount = Math.ceil(result.length / itemsPerPage);
        } else {
          console.warn('Неожиданный формат данных:', result);
          setError('Неверный формат данных от сервера');
        }

        console.log('Загруженные статьи:', articlesData);

        const formattedArticles = articlesData.map(article => {
          let coverImage = null;
          if (article.coverImage) {
            if (article.coverImage.data && article.coverImage.data.attributes) {
              coverImage = {
                url: article.coverImage.data.attributes.url,
              };
            } else if (article.coverImage.attributes) {
              coverImage = {
                url: article.coverImage.attributes.url,
              };
            } else if (article.coverImage.url) {
              coverImage = {
                url: article.coverImage.url,
              };
            }
          }

          let author = null;
          if (article.author) {
            if (article.author.data && article.author.data.attributes) {
              author = article.author.data.attributes;
            } else if (article.author.attributes) {
              author = article.author.attributes;
            } else {
              author = article.author;
            }
          }

          let category = null;
          if (article.category) {
            if (article.category.data && article.category.data.attributes) {
              category = article.category.data.attributes;
            } else if (article.category.attributes) {
              category = article.category.attributes;
            } else {
              category = article.category;
            }
          }

          return {
            id: article.id || article._id,
            title: article.title || `Статья ${article.id || article._id}`,
            excerpt: article.excerpt || 'Нет описания',
            content: article.content || '',
            coverImage,
            author,
            category,
            publishedAt: article.publishedAt || article.published_at,
            views: article.views || 0,
            readingTime: article.readingTime || Math.ceil((article.content?.length || 0) / 1200),
            isFeatured: article.isFeatured || false,
          };
        });

        setArticles(formattedArticles);
        setPagination({
          total,
          pageCount,
          currentPage: page,
        });
      } catch (err) {
        console.error('Ошибка загрузки статей:', err);
        setError(`Ошибка загрузки статей: ${err.message}`);
      } finally {
        setLoading(false);
      }
    },
    [itemsPerPage],
  );

  const handleDeleteArticle = async articleId => {
    if (!window.confirm('Вы уверены, что хотите удалить эту статью?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/articles/${articleId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.ok) {
        fetchArticles(page);
      } else {
        const errorData = await response.json();
        alert(`Ошибка удаления: ${errorData.error?.message || 'Неизвестная ошибка'}`);
      }
    } catch (err) {
      console.error('Ошибка удаления:', err);
      alert('Ошибка удаления статьи');
    }
  };

  const handlePublishArticle = async articleId => {
    try {
      const response = await fetch(`${API_BASE}/api/articles/${articleId}/publish`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      const json = await response.json();
      if (response.ok) {
        fetchArticles(page);
        alert('Статья опубликована!');
      } else {
        alert(`Ошибка публикации: ${json.error?.message || 'Неизвестная ошибка'}`);
      }
    } catch (err) {
      console.error('Ошибка публикации:', err);
      alert('Ошибка публикации статьи');
    }
  };

  const changePage = newPage => {
    setSearchParams(prev => {
      const params = new URLSearchParams(prev);
      params.set('page', Math.max(1, newPage));
      return params;
    });
    window.scrollTo(0, 0);
  };

  const renderPagination = () => {
    if (!pagination || pagination.pageCount <= 1) return null;

    const canGoBack = page > 1;
    const canGoForward = page < pagination.pageCount;

    return (
      <div
        className="pagination"
        style={{
          marginTop: '30px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '15px',
        }}
      >
        <button
          disabled={!canGoBack}
          onClick={() => changePage(page - 1)}
          aria-label="Предыдущая страница"
          style={{
            background: canGoBack ? '#333' : '#f0f0f0',
            color: canGoBack ? '#fff' : '#999',
            border: '1px solid #ddd',
            padding: '8px 16px',
            borderRadius: '4px',
            cursor: canGoBack ? 'pointer' : 'not-allowed',
            opacity: canGoBack ? 1 : 0.6,
          }}
        >
          ← Назад
        </button>

        <span style={{ fontSize: '14px', color: '#666' }}>
          Страница {page} из {pagination.pageCount}
        </span>

        <button
          disabled={!canGoForward}
          onClick={() => changePage(page + 1)}
          aria-label="Следующая страница"
          style={{
            background: canGoForward ? '#333' : '#f0f0f0',
            color: canGoForward ? '#fff' : '#999',
            border: '1px solid #ddd',
            padding: '8px 16px',
            borderRadius: '4px',
            cursor: canGoForward ? 'pointer' : 'not-allowed',
            opacity: canGoForward ? 1 : 0.6,
          }}
        >
          Вперёд →
        </button>
      </div>
    );
  };

  if (loading && userRole === null) {
    return (
      <div className="container">
        <div className="profile-loading">Загрузка...</div>
      </div>
    );
  }

  if (userRole !== 'Editor') {
    return (
      <div className="container">
        <div className="error-message">У вас нет прав для доступа к этой странице</div>
        <div className="profile-actions">
          <button
            onClick={() => navigate('/profile')}
            className="logout-btn"
            style={{ background: '#0077ff' }}
          >
            Вернуться в профиль
          </button>
        </div>
      </div>
    );
  }

  const publishedCount = articles.filter(article => article.publishedAt).length;
  const totalArticles = pagination?.total || 0;

  return (
    <div>
      <div className="container">
        <div className="profile-header">
          <div className="avatar-placeholder">📝</div>
          <div className="profile-title">
            <h1>Управление статьями</h1>
            <div className="username">Только для редакторов</div>
          </div>
        </div>

        <div className="profile-info">
          <div className="info-card">
            <div className="info-label">Всего статей</div>
            <div className="info-value">{totalArticles}</div>
          </div>

          <div className="info-card">
            <div className="info-label">Опубликовано</div>
            <div className="info-value">{publishedCount}</div>
          </div>

          <div className="info-card">
            <div className="info-label">Текущая страница</div>
            <div className="info-value">{page}</div>
          </div>
        </div>

        {error && (
          <div className="info-card" style={{ borderLeftColor: '#dc3545', background: '#ffe6e6' }}>
            <div className="info-label" style={{ color: '#dc3545' }}>
              Ошибка
            </div>
            <div className="info-value" style={{ color: '#dc3545' }}>
              {error}
            </div>
          </div>
        )}

        <div className="editor-content">
          <h3>Все статьи ({totalArticles})</h3>
          {loading ? (
            <div className="profile-loading" style={{ textAlign: 'center', padding: '40px' }}>
              Загрузка статей...
            </div>
          ) : articles.length === 0 ? (
            <div className="empty-state">
              <p>Статьи не найдены</p>
              <button
                onClick={() => navigate('/article/create/')}
                className="logout-btn"
                style={{ background: '#28a745', width: '100%', maxWidth: '300px' }}
              >
                Создать первую статью
              </button>
            </div>
          ) : (
            <>
              <EditArticleCard
                articles={articles}
                isEditor={true}
                onDelete={handleDeleteArticle}
                onPublish={handlePublishArticle}
              />
              {renderPagination()}
            </>
          )}
        </div>

        <div className="profile-actions" style={{ marginTop: '40px' }}>
          <button
            onClick={() => navigate('/profile')}
            className="logout-btn"
            style={{
              background: '#6c757d',
              width: '100%',
              maxWidth: '300px',
            }}
          >
            Вернуться в профиль
          </button>
          <button
            onClick={() => navigate('/article/create/')}
            className="logout-btn"
            style={{
              background: '#28a745',
              width: '100%',
              maxWidth: '300px',
            }}
          >
            Создать новую статью
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditorArticlesList;
