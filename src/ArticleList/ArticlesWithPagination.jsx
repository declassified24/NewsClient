import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import ArticlesList from './ArticleList';
import './ArticlesWithPagination.css';

const ArticlesWithPagination = ({
  fetchArticles,
  title = 'Последние статьи',
  showCount = false,
  countText = 'Найдено {count} статей',
}) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [articles, setArticles] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [additionalData, setAdditionalData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const loadArticles = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const {
        articles: fetchedArticles,
        pagination: fetchedPagination,
        ...extraData
      } = await fetchArticles(page);
      console.log('fetch', await fetchArticles(page));
      setArticles(fetchedArticles);
      setPagination(fetchedPagination);
      setAdditionalData(extraData);
    } catch (err) {
      console.error('Ошибка загрузки статей:', err);
      setError('Не удалось загрузить статьи');
    } finally {
      setLoading(false);
    }
  }, [fetchArticles, page]);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  const changePage = newPage => {
    setSearchParams(prev => {
      const params = new URLSearchParams(prev);
      params.set('page', Math.max(1, newPage));
      return params;
    });
  };

  const renderTitle = () => (typeof title === 'function' ? title(additionalData) : title);

  const renderCount = () => {
    if (!showCount || typeof additionalData.count !== 'number') return null;

    const text =
      typeof countText === 'function'
        ? countText(additionalData.count, additionalData)
        : countText.replace('{count}', additionalData.count);

    return <h3>{text}</h3>;
  };

  const total = pagination?.total ?? 0;
  const hasArticles = articles.length > 0;

  const noArticlesAtAll = total === 0;
  const noArticlesOnPage = !hasArticles && total > 0;

  const canGoBack = page > 1 && !noArticlesAtAll;
  const canGoForward = pagination && page < pagination.pageCount;

  console.log(
    `total = ${total}, hasArticles = ${hasArticles}, noArticlesAtAll = ${noArticlesAtAll}, noArticlesOnPage = ${noArticlesOnPage}, canGoBack=${canGoBack}, canGoForward=${canGoForward}`,
  );
  console.log(`pagination:`, pagination);

  return (
    <div className="articles-with-pagination">
      <h1 className="articles-with-pagination__title">{renderTitle()}</h1>

      {renderCount()}

      {loading && <p className="articles-with-pagination__loading">Загрузка...</p>}

      {error && <p className="articles-with-pagination__error">{error}</p>}

      {!loading && !error && (
        <>
          {hasArticles && <ArticlesList articles={articles} />}

          {(noArticlesAtAll || noArticlesOnPage) && (
            <div className="no-articles-message">
              <p>Статей нет</p>
            </div>
          )}

          {!noArticlesAtAll && (canGoBack || canGoForward) && (
            <div className="pagination">
              <button
                disabled={!canGoBack}
                onClick={() => changePage(page - 1)}
                aria-label="Предыдущая страница"
              >
                ← Назад
              </button>

              {pagination && (
                <span>
                  Страница {page} из {pagination.pageCount}
                </span>
              )}

              <button
                disabled={!canGoForward}
                onClick={() => changePage(page + 1)}
                aria-label="Следующая страница"
              >
                Вперёд →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ArticlesWithPagination;
