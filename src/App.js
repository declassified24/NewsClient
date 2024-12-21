import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './header/header';
import Main from './main/main';
import Footer from './footer/footer';
import ViewCategory from './pages/ViewCategory';
import ViewArticle from './pages/ViewArticle';
import AuthPage from './pages/AuthPage';
import UserProfile from './pages/UserProfile';
import ArticleWorkspace from './pages/ArticleWorkspace';
import EditorArticlesList from './pages/EditorArticlesList';
function App() {
  const handleLogin = user => {
    console.log('Пользователь вошел:', user);
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/search/" element={<Home />} />
        <Route path="/category/:slug" element={<ViewCategory />} />
        <Route path="/article/:slug" element={<ViewArticle />} />
        <Route path="/auth/" element={<AuthPage onLogin={handleLogin} />} />
        <Route path="/profile/" element={<UserProfile />} />
        <Route path="/article/create/" element={<ArticleWorkspace mode={'create'} />} />
        <Route path="/article/edit/:id" element={<ArticleWorkspace mode={'edit'} />} />
        <Route path="/editor-articles" element={<EditorArticlesList />} />
      </Routes>
    </Router>
  );
}

function Home() {
  return (
    <div className="App">
      <Header />
      <Main />
      <Footer />
    </div>
  );
}

export default App;
