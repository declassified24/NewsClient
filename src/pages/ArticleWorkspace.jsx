import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './ArticleWorkspace.css';

const API_BASE = 'http://localhost:1337/api';

const ArticleWorkspace = ({ mode }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    source: '',
    isFeatured: false,
    category: null,
    author: null,
    tags: [],
    coverImage: null,
  });

  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formErrors, setFormErrors] = useState({}); // Добавляем состояние для ошибок формы
  const [imagePreview, setImagePreview] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [newTagName, setNewTagName] = useState('');

  useEffect(() => {
    fetchUserRole();
    fetchCategories();
    if (mode === 'edit' && id) {
      fetchArticle();
    }
  }, [mode, id]);

  const fetchUserRole = async () => {
    try {
      const response = await fetch(`${API_BASE}/auth/role`, {
        credentials: 'include',
      });
      if (response.ok) {
        const roleData = await response.json();
        setUserRole(roleData.role || null);
      } else {
        if (response.status === 403) {
          navigate('/auth');
        } else {
          console.error('Не удалось получить роль пользователя');
          setUserRole(null);
        }
      }
    } catch (err) {
      console.error('Ошибка загрузки роли пользователя:', err);
      setUserRole(null);
    }
  };

  const isEditor = userRole === 'Editor';

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_BASE}/categories`);
      const data = await response.json();
      console.log(data);
      setCategories(data || []);
    } catch (err) {
      console.error('Ошибка загрузки категорий:', err);
    }
  };

  const fetchArticle = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/articles/id/${id}`);
      const { data } = await response.json();

      if (data) {
        setFormData({
          title: data.title || '',
          content: data.content || '',
          excerpt: data.excerpt || '',
          source: data.source || '',
          isFeatured: data.isFeatured || false,
          category: data.category?.id || null,
          author: data.author?.id || null,
          coverImage: data.coverImage?.id || null,
        });
        setTags(data.tags);
        if (data.coverImage?.url) {
          setImagePreview(`${API_BASE.replace('/api', '')}${data.coverImage.url}`);
        }
      }
    } catch (err) {
      setError('Ошибка загрузки статьи');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};

    // Проверка обязательных полей
    if (!formData.title.trim()) errors.title = 'Заголовок обязателен';
    if (!formData.excerpt.trim()) errors.excerpt = 'Краткое описание обязательно';
    if (!formData.content.trim()) errors.content = 'Содержание обязательно';

    // Проверка категории - теперь обязательна
    if (!formData.category) errors.category = 'Категория обязательна';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = e => {
    const { name, value, type, checked } = e.target;

    if (name === 'isFeatured' && !isEditor) {
      return;
    }

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    // Очищаем ошибку при изменении поля
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleAddTag = e => {
    e.preventDefault();
    if (!newTagName) return;

    const exists = tags.find(t => t.name === newTagName);
    if (!exists) {
      setTags([...tags, { name: newTagName }]);
      setNewTagName('');
    }
  };

  const handleRemoveTag = tag => {
    console.log(tags);
    console.log(tag);
    setTags(tags.filter(t => t.name !== tag.name));
  };

  const handleNewTagChange = e => {
    setNewTagName(e.target.value);
  };

  const handleSelectChange = e => {
    const { name, value } = e.target;
    const selectedValue = value ? parseInt(value) : null;

    setFormData(prev => ({
      ...prev,
      [name]: selectedValue,
    }));

    // Очищаем ошибку категории при выборе
    if (name === 'category' && formErrors.category) {
      setFormErrors(prev => ({ ...prev, category: '' }));
    }
  };

  const handleImageUpload = async e => {
    const file = e.target.files[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);

    try {
      const formData = new FormData();
      formData.append('files', file);

      const response = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      const uploadedFiles = await response.json();
      console.log(uploadedFiles);

      if (uploadedFiles && uploadedFiles[0]) {
        setFormData(prev => ({
          ...prev,
          coverImage: uploadedFiles[0].id,
        }));
      }
    } catch (err) {
      console.error('Ошибка загрузки изображения:', err);
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();

    // Валидация формы
    if (!validateForm()) {
      setError('Пожалуйста, заполните все обязательные поля');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        data: {
          title: formData.title,
          content: formData.content,
          excerpt: formData.excerpt,
          source: formData.source,
          isFeatured: isEditor ? formData.isFeatured : false,
          category: formData.category, // Теперь это обязательное поле
          author: formData.author,
          tags: tags,
          coverImage: formData.coverImage,
        },
      };

      let url = `${API_BASE}/articles`;
      let method = 'POST';

      if (mode === 'edit' && id) {
        url = `${API_BASE}/articles/${id}`;
        method = 'PUT';
      }

      const response = await fetch(url, {
        method,
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        navigate('/profile');
      } else {
        const errorData = await response.json();
        setError(errorData.error?.message || 'Ошибка сохранения');
      }
    } catch (err) {
      setError('Сетевая ошибка');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && mode === 'edit') {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="workspace">
      <h1 className="workspace__title">
        {mode === 'create' ? 'Создание статьи' : 'Редактирование статьи'}
      </h1>

      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit} className="article-form" noValidate>
        <div className="form-group">
          <label htmlFor="title">Заголовок *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            required
            placeholder="Введите заголовок статьи"
            className={formErrors.title ? 'input-error' : ''}
          />
          {formErrors.title && <span className="error-text">{formErrors.title}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="excerpt">Краткое описание *</label>
          <textarea
            id="excerpt"
            name="excerpt"
            value={formData.excerpt}
            onChange={handleInputChange}
            required
            rows="3"
            placeholder="Краткое описание для превью"
            className={formErrors.excerpt ? 'input-error' : ''}
          />
          {formErrors.excerpt && <span className="error-text">{formErrors.excerpt}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="content">Содержание *</label>
          <textarea
            id="content"
            name="content"
            value={formData.content}
            onChange={handleInputChange}
            required
            rows="10"
            placeholder="Полный текст статьи"
            className={formErrors.content ? 'input-error' : ''}
          />
          {formErrors.content && <span className="error-text">{formErrors.content}</span>}
        </div>

        <div className="form-group">
          <label>Изображение обложки</label>
          <div className="image-upload">
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" className="image-preview" />
            ) : (
              <div className="image-placeholder">Нет изображения</div>
            )}
            <input
              type="file"
              id="coverImage"
              accept="image/*"
              onChange={handleImageUpload}
              className="image-input"
            />
            <label htmlFor="coverImage" className="image-upload-button">
              {imagePreview ? 'Заменить изображение' : 'Загрузить изображение'}
            </label>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="category">Категория *</label> {/* Добавлена звездочка */}
            <select
              id="category"
              name="category"
              value={formData.category || ''}
              onChange={handleSelectChange}
              required
              className={formErrors.category ? 'input-error' : ''}
            >
              <option value="">Выберите категорию</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {formErrors.category && <span className="error-text">{formErrors.category}</span>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="source">Источник</label>
          <input
            type="text"
            id="source"
            name="source"
            value={formData.source}
            onChange={handleInputChange}
            placeholder="URL или название источника"
          />
        </div>

        <div className="form-group">
          <label>Теги</label>
          <div className="tags-container">
            {tags.map(tag => (
              <button
                key={tag.name}
                type="button"
                className={'tag--active'}
                onClick={() => handleRemoveTag(tag)}
              >
                {tag.name}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <div className="tags-container-handler">
            <input
              type="text"
              id="tags-input"
              name="tags-input"
              value={newTagName}
              onChange={handleNewTagChange}
              placeholder="Введите тег"
            />
            <button className="add-tags-button" onClick={handleAddTag}>
              Добавить тег
            </button>
          </div>
        </div>

        <div className={`form-group checkbox-group ${!isEditor ? 'checkbox-group--disabled' : ''}`}>
          <input
            type="checkbox"
            id="isFeatured"
            name="isFeatured"
            checked={formData.isFeatured}
            onChange={handleInputChange}
            disabled={!isEditor}
          />
          <label htmlFor="isFeatured">Избранная статья</label>
        </div>

        <div className="form-actions">
          <button type="button" onClick={() => navigate('/profile')} className="btn btn--secondary">
            Отмена
          </button>
          <button type="submit" disabled={loading} className="btn btn--primary">
            {loading ? 'Сохранение...' : mode === 'create' ? 'Создать' : 'Сохранить'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ArticleWorkspace;
