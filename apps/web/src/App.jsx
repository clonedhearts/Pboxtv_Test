import Home from "./pages/Home";
import PropTypes from "prop-types";
import MovieDetails from "./pages/MovieDetails";
import TvDetails from "./pages/TvDetails";
import Movies from "./pages/Movies";
import Series from "./pages/Series";
import SimilarMov from "./pages/SimilarMov";
import SimilarSeries from "./pages/SimilarSeries";
import SearResults from "./pages/SearchResults";
import NotFoundPage from "./pages/NotFound";
import SiteHeader from "./components/SiteHeader";
import Footer from "./components/Footer";
import ReactGa from "react-ga";
import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

function PageShell({ children }) {
  return (
    <div className="mx-auto w-full max-w-[1540px] px-4 pb-10 pt-8 md:px-8 lg:px-10">
      {children}
    </div>
  );
}

PageShell.propTypes = {
  children: PropTypes.node,
};

function App() {
  ReactGa.initialize("G-PEYPNWE24K");
  useEffect(() => {
    ReactGa.pageview(window.location.pathname + window.location.search);
  }, []);
  return (
    <BrowserRouter>
      <SiteHeader />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="mov/:movieID"
          element={
            <PageShell>
              <MovieDetails />
            </PageShell>
          }
        />
        <Route
          path="ser/:seriesID"
          element={
            <PageShell>
              <TvDetails />
            </PageShell>
          }
        />
        <Route
          path="/Movies"
          element={
            <PageShell>
              <Movies />
            </PageShell>
          }
        />
        <Route
          path="/Series"
          element={
            <PageShell>
              <Series />
            </PageShell>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
        <Route
          path="/similarMov/:movieID"
          element={
            <PageShell>
              <SimilarMov />
            </PageShell>
          }
        />
        <Route
          path="/similarSeries/:seriesID"
          element={
            <PageShell>
              <SimilarSeries />
            </PageShell>
          }
        />
        <Route
          path="/search/:searchResult"
          element={
            <PageShell>
              <SearResults />
            </PageShell>
          }
        />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}
export default App;
