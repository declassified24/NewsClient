import React, { useEffect, useState } from 'react';
import './footer.css';

const API_URL = 'http://localhost:1337/api/categories/';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const [categories, setCategories] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const VISIBLE_LIMIT = 5;

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(API_URL);
        if (!response.ok) {
          throw new Error(`Ошибка HTTP: ${response.status}`);
        }
        const data = await response.json();
        setCategories(data);
      } catch (err) {
        console.error('Ошибка при получении разделов:', err);
        setError('Не удалось загрузить разделы.');
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const visibleCategories = showAll ? categories : categories.slice(0, VISIBLE_LIMIT);

  return (
    <footer className="footer">
      <div className="footer__content">
        <div className="footer__section footer__section--links">
          <h3>Разделы</h3>

          {loading && <p>Загрузка...</p>}
          {error && <p className="footer__error">{error}</p>}

          {!loading && !error && (
            <>
              <ul>
                {visibleCategories.map(c => (
                  <li key={c.id}>
                    <a href={`/category/${c.slug}`}>{c.name || c.title}</a>
                  </li>
                ))}
              </ul>

              {categories.length > VISIBLE_LIMIT && (
                <button className="footer__show-all-btn" onClick={() => setShowAll(!showAll)}>
                  {showAll ? 'Скрыть' : 'Посмотреть все'}
                </button>
              )}
            </>
          )}
        </div>

        <div className="footer__section footer__section--info">
          <h3>Информация</h3>
          <ul>
            <li>
              <a href="/about">О нас</a>
            </li>
            <li>
              <a href="/contact">Связаться с нами</a>
            </li>
            <li>
              <a href="/privacy">Политика конфиденциальности</a>
            </li>
            <li>
              <a href="/terms">Условия использования</a>
            </li>
          </ul>
        </div>

        <div className="footer__section footer__section--social">
          <h3>Мы в соцсетях</h3>
          <div className="social__icons">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              📘
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Twitter"
            >
              🐦
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              📸
            </a>
          </div>
          <p className="footer__email">📩 support@newshub.com</p>
        </div>
      </div>

      <hr className="footer__divider" />

      <div className="footer__bottom">
        <p>&copy; {currentYear} NewsHub. Все права защищены.</p>
      </div>
    </footer>
  );
};

export default Footer;
