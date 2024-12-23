import React, { useState, useEffect } from 'react';
import './Header.css';
import { useNavigate } from 'react-router-dom';
import { buildQueryUrl, clearFilters, addFilter, createArticleFilter } from '../utils/filters';

const API_URL = 'http://localhost:1337/api/categories/';

const Header = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filtersState, setFiltersState] = useState({
    category: '',
    featured: false,
    minViews: '',
    maxViews: '',
    minReadingTime: '',
    maxReadingTime: '',
    sortBy: '',
    tag: '',
  });

  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(API_URL);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setCategories(data);
      } catch (err) {
        console.error('Ошибка при получении категорий:', err);
        setError('Не удалось загрузить разделы.');
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const handleSearch = e => {
    e.preventDefault();
    const url = buildQueryUrl('/search', '', searchTerm);
    navigate(url);
  };

  const handleFilterChange = e => {
    const { name, value, type, checked } = e.target;
    setFiltersState(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const applyFilters = () => {
    clearFilters();

    if (filtersState.category) {
      addFilter(createArticleFilter('category', 'id', '$eq', filtersState.category));
    }

    if (filtersState.featured) {
      addFilter(createArticleFilter('isFeatured', [], '$eq', 'true'));
    }

    if (filtersState.minViews) {
      addFilter(createArticleFilter('views', [], '$gte', filtersState.minViews));
    }

    if (filtersState.maxViews) {
      addFilter(createArticleFilter('views', [], '$lte', filtersState.maxViews));
    }

    if (filtersState.minReadingTime) {
      addFilter(createArticleFilter('readingTime', [], '$gte', filtersState.minReadingTime));
    }

    if (filtersState.maxReadingTime) {
      addFilter(createArticleFilter('readingTime', [], '$lte', filtersState.maxReadingTime));
    }

    if (filtersState.tag) {
      addFilter(createArticleFilter('tags', ['name'], '$contains', filtersState.tag));
    }

    const url = buildQueryUrl('/', filtersState.sortBy, searchTerm);
    navigate(url);
    setShowFilters(false);
  };

  const resetFilters = () => {
    clearFilters();
    setFiltersState({
      category: '',
      featured: false,
      minViews: '',
      maxViews: '',
      minReadingTime: '',
      maxReadingTime: '',
      sortBy: '',
      tag: '',
    });
    navigate('/');
    setShowFilters(false);
  };

  return (
    <header className="header">
      <div className="header__top">
        <div className="header__logo">
          <a href="/" title="На главную">
            <span className="logo__text">📰 NewsHub</span>
          </a>
        </div>
        <form className="header__search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Поиск по новостям..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="search__input"
          />
          <button type="submit" className="search__button">
            <span role="img" aria-label="Поиск">
              🔍
            </span>
          </button>
        </form>
        <div className="header__actions">
          <button
            className="filter__button"
            onClick={() => setShowFilters(!showFilters)}
            title="Фильтры"
          >
            <span role="img" aria-label="Фильтры">
              ⚙️
            </span>
            <span className="filter__text">Фильтры</span>
          </button>
          <button className="profile__button" onClick={() => navigate('/profile')}>
            <span role="img" aria-label="Профиль">
              👤
            </span>
            <span className="profile__text">Профиль</span>
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="filters-panel">
          <div className="filters__content">
            <div className="filters__section">
              <h3 className="filters__title">Сортировка</h3>
              <select
                name="sortBy"
                value={filtersState.sortBy}
                onChange={handleFilterChange}
                className="filter__select"
              >
                <option value="">Без сортировки</option>
                <option value="newest">Сначала новые</option>
                <option value="oldest">Сначала старые</option>
                <option value="popular">По популярности</option>
                <option value="title-asc">По названию (А-Я)</option>
                <option value="title-desc">По названию (Я-А)</option>
              </select>
            </div>

            <div className="filters__section">
              <h3 className="filters__title">Категория</h3>
              <select
                name="category"
                value={filtersState.category}
                onChange={handleFilterChange}
                className="filter__select"
              >
                <option value="">Все категории</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name || category.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="filters__section">
              <h3 className="filters__title">Дополнительно</h3>
              <label className="filter__checkbox">
                <input
                  type="checkbox"
                  name="featured"
                  checked={filtersState.featured}
                  onChange={handleFilterChange}
                />
                <span>Только избранные</span>
              </label>

              <div className="filter__range-group">
                <input
                  type="number"
                  name="minViews"
                  placeholder="Мин. просмотры"
                  value={filtersState.minViews}
                  onChange={handleFilterChange}
                  className="filter__input"
                  min="0"
                />
                <input
                  type="number"
                  name="maxViews"
                  placeholder="Макс. просмотры"
                  value={filtersState.maxViews}
                  onChange={handleFilterChange}
                  className="filter__input"
                  min="0"
                />
              </div>

              <div className="filter__range-group">
                <input
                  type="number"
                  name="minReadingTime"
                  placeholder="Мин. время чтения (мин)"
                  value={filtersState.minReadingTime}
                  onChange={handleFilterChange}
                  className="filter__input"
                  min="0"
                />
                <input
                  type="number"
                  name="maxReadingTime"
                  placeholder="Макс. время чтения (мин)"
                  value={filtersState.maxReadingTime}
                  onChange={handleFilterChange}
                  className="filter__input"
                  min="0"
                />
              </div>

              <input
                type="text"
                name="tag"
                placeholder="Тег..."
                value={filtersState.tag}
                onChange={handleFilterChange}
                className="filter__input"
              />
            </div>

            <div className="filters__buttons">
              <button type="button" onClick={applyFilters} className="filter__apply">
                Применить фильтры
              </button>
              <button type="button" onClick={resetFilters} className="filter__reset">
                Сбросить
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className="header__categories">
        {loading && <p>Загрузка разделов...</p>}
        {error && <p className="error-message">{error}</p>}

        {!loading &&
          !error &&
          categories.map(category => (
            <a key={category.id} href={`/category/${category.slug}`} className="category-link">
              {category.name || category.title}
            </a>
          ))}
      </nav>
    </header>
  );
};

export default Header;
