import React, { useEffect, useState } from 'react';
import { marked } from 'marked';
import './ViewArticle.css';
import { useParams } from 'react-router-dom';
import Header from '../header/header';
import Footer from '../footer/footer';

const API_BASE = 'http://localhost:1337';

export default function ArticlePage() {
  const [article, setArticle] = useState(null);
  const [error, setError] = useState('');
  const { slug } = useParams();

  useEffect(() => {
    let isLoaded = false;

    async function load() {
      if (isLoaded) return;
      isLoaded = true;

      try {
        const res = await fetch(`${API_BASE}/api/articles/${slug}`); //Вызывается 2 раза из-за <React.StrictMode> в App.js

        if (!res.ok) throw new Error('Ошибка при получении статьи');

        const json = await res.json();
        if (!json.data) throw new Error('Статья не найдена');

        setArticle(json.data);
      } catch (e) {
        console.error(e);
        setError('Не удалось загрузить статью');
      }
    }

    load();

    return () => {
      isLoaded = true;
    };
  }, [slug]);

  if (error) {
    return (
      <div className="container">
        <h1>{error}</h1>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="container">
        <h1>Загрузка...</h1>
      </div>
    );
  }

  const {
    title,
    excerpt,
    content,
    views,
    readingTime,
    author,
    category,
    tags,
    source,
    coverImage,
  } = article;

  const coverUrl = coverImage?.url ? `${coverImage.url}` : null;

  return (
    <div>
      <Header></Header>
      <div className="container">
        <div style={{ display: 'flex' }}>
          {coverUrl && (
            <img
              src={API_BASE + coverUrl}
              alt={title}
              className="cover-image"
              height="150"
              width="150"
            />
          )}
          <h1>{title}</h1>
        </div>

        <div className="meta">
          Просмотры: {views} | Время чтения: {readingTime} мин
        </div>

        <div className="excerpt">{excerpt}</div>

        <div className="content" dangerouslySetInnerHTML={{ __html: marked(content) }} />

        {author ? (
          <div className="authors">
            <span key={author.id} className="author">
              {author.username}
            </span>
          </div>
        ) : null}

        {category?.data ? <div className="category">{category.data.attributes.name}</div> : null}

        {tags?.length ? (
          <div className="tags">
            {tags.map(tag => (
              <span key={tag.id} className="tag">
                {tag.name}
              </span>
            ))}
          </div>
        ) : null}

        {source && <div className="source">Источник: {source}</div>}
      </div>
      <Footer></Footer>
    </div>
  );
}
