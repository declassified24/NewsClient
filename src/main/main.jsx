import React from 'react';
import ArticlesWithPagination from '../ArticleList/ArticlesWithPagination';
import { useLocation } from 'react-router-dom';
import './main.css';

const API_BASE = 'http://localhost:1337';

const Main = () => {
  const location = useLocation();
  let API_URL;
  const searchParams = new URLSearchParams(location.search);
  if (location.pathname == '/search') {
    API_URL = `${API_BASE}/api/articles/search?populate=author,category,coverImage`;
  } else {
    API_URL = `${API_BASE}/api/articles?populate=author,category,coverImage`;
  }
  console.log(API_URL);
  const fetchArticles = async (page = 1) => {
    console.log(`${API_URL}&pagination[page]=${page}&${searchParams}`);
    const response = await fetch(`${API_URL}&pagination[page]=${page}&${searchParams}`);

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const json = await response.json();
    console.log(json);
    return {
      articles: json.data,
      pagination: json.meta.pagination,
    };
  };

  return (
    <main className="main">
      <ArticlesWithPagination fetchArticles={fetchArticles} title="Последние статьи" />
    </main>
  );
};

export default Main;
