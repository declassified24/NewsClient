import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './UserProfile.css';
import Header from '../header/header';
import Footer from '../footer/footer';
import EditArticleCard from '../EditArticles/EditArticleCard';

const API_BASE = 'http://localhost:1337';

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [articles, setArticles] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const onDelete = async id => {
    if (!window.confirm('Вы уверены, что хотите удалить эту статью?')) {
      return;
    }
    try {
      const response = await fetch(`${API_BASE}/api/articles/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (response.ok) {
        const json = await response.json();
        console.log(json);
        setArticles(articles.filter(a => a.id !== json.data.id));
      } else {
        const errorData = await response.json();
        alert(`Ошибка удаления: ${errorData.error?.message || 'Неизвестная ошибка'}`);
      }
    } catch (err) {
      console.error('Ошибка удаления:', err);
      alert('Ошибка удаления статьи');
    }
  };
  const onPublish = async id => {
    const response = await fetch(`${API_BASE}/api/articles/${id}/publish`, {
      method: 'PATCH',
      credentials: 'include',
    });
    if (response.ok) {
      const json = await response.json();
      console.log(json);
      setArticles(articles.map(a => (a.id === json.data.id ? json.data : a)));
    }
  };

  useEffect(() => {
    let isLoaded = false;

    async function load() {
      if (isLoaded) return;

      try {
        const res = await fetch(`${API_BASE}/api/users/me`, {
          credentials: 'include',
        });

        if (!res.ok) {
          if (res.status === 401) {
            navigate('/auth');
            return;
          }
          throw new Error('Ошибка при получении данных профиля');
        }

        const json = await res.json();
        setUser(json);
        const roleRes = await fetch(`${API_BASE}/api/auth/role`, {
          credentials: 'include',
        });
        const roleJson = await roleRes.json();
        setRole(roleJson);
        console.log(roleJson);
        const articlesRes = await fetch(
          `${API_BASE}/api/articles/all?filters[author][id]=${json.id}&populate=coverImage,author,category`,
          { credentials: 'include' },
        );
        const articlesJson = await articlesRes.json();
        setArticles(articlesJson.data);
      } catch (e) {
        console.error(e);
        setError('Не удалось загрузить профиль');
      } finally {
        setLoading(false);
      }
    }

    load();

    return () => {
      isLoaded = true;
    };
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch (e) {
      console.error('Ошибка при выходе', e);
    }
    navigate('/auth');
  };

  const handleGoToEditorPage = () => {
    navigate('/editor-articles');
  };

  if (error && !loading) {
    return (
      <div>
        <Header />
        <div className="container">
          <h1>{error}</h1>
          <button className="logout-btn" onClick={() => navigate('/auth')}>
            Войти
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  if (loading) {
    return (
      <div>
        <Header />
        <div className="container">
          <h1>Загрузка профиля...</h1>
        </div>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div>
        <Header />
        <div className="container">
          <h1>Профиль не найден</h1>
          <button className="logout-btn" onClick={() => navigate('/login')}>
            Войти
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  const { email, username } = user;
  const isEditor = role?.role === 'Editor';

  return (
    <div>
      <Header />
      <div className="container">
        <div className="profile-header">
          <div className="avatar-placeholder">{username?.charAt(0)?.toUpperCase() || 'U'}</div>
          <div className="profile-title">
            <h1>Профиль пользователя</h1>
            <div className="username">@{username || 'user'}</div>
          </div>
        </div>

        <div className="profile-info">
          <div className="info-card">
            <div className="info-label">Email</div>
            <div className="info-value">{email || 'Не указан'}</div>
          </div>

          <div className="info-card">
            <div className="info-label">Имя пользователя</div>
            <div className="info-value">{username || 'Не указан'}</div>
          </div>

          <div className="info-card">
            <div className="info-label">Роль</div>
            <div className={`role-badge ${isEditor ? 'admin' : 'user'}`}>
              {role?.role || 'Пользователь'}
            </div>
          </div>
        </div>

        <div className="profile-actions">
          {isEditor && (
            <button className="editor-action-btn" onClick={handleGoToEditorPage}>
              Режим редактора
            </button>
          )}

          <button className="logout-btn" onClick={handleLogout}>
            Выйти из аккаунта
          </button>
        </div>

        <h3>
          Ваши статьи ({articles.length})
          <Link to="/article/create" className="create-article-link">
            <b>Создать</b>
          </Link>
        </h3>
        <EditArticleCard
          articles={articles}
          isEditor={isEditor}
          onDelete={onDelete}
          onPublish={onPublish}
        />
      </div>
      <Footer />
    </div>
  );
}
