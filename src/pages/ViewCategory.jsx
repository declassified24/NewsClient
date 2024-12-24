import React from 'react';
import { useParams } from 'react-router-dom';
import Header from '../header/header';
import Footer from '../footer/footer';
import ArticlesWithPagination from '../ArticleList/ArticlesWithPagination';

const API_BASE = 'http://localhost:1337';
const API_URL = `${API_BASE}/api/articles?populate=author,category,coverImage`;

const ViewCategory = () => {
  const { slug } = useParams();

  const fetchCategoryArticles = async (page = 1) => {
    const categoryResponse = await fetch(`${API_BASE}/api/categories/${slug}`);

    if (!categoryResponse.ok) {
      throw new Error(`HTTP Error: ${categoryResponse.status}`);
    }

    const categoryJson = await categoryResponse.json();
    const category = categoryJson.data;

    const response = await fetch(
      `${API_URL}&pagination[page]=${page}&filters[category][slug][$eq]=${slug}`,
    );

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const json = await response.json();

    return {
      articles: json.data,
      pagination: json.meta.pagination,
      category,
      count: category?.articles?.count || 0,
    };
  };

  return (
    <div>
      <Header />
      <main className="main">
        <ArticlesWithPagination
          fetchArticles={fetchCategoryArticles}
          title={data => `Последние статьи в категории ${data.category?.name || ''}`}
          showCount={true}
          countText="Найдено {count} статей"
        />
      </main>
      <Footer />
    </div>
  );
};

export default ViewCategory;
