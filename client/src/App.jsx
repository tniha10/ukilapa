import { BrowserRouter, Route, Routes } from "react-router-dom";
import HomePage from "./features/home/HomePage.jsx";
import NotFoundPage from "./features/notFound/NotFoundPage.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <header className="site-header">
          <div className="container header-inner">
            <span className="brand">UkilApa</span>
          </div>
        </header>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
