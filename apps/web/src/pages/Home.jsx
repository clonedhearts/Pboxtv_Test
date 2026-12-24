import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { BiSolidMovie, BiListUl, BiStar, BiTrendingUp } from "react-icons/bi";
import { BsTv } from "react-icons/bs";
import SEO from "../components/SEO";
import OneiHero from "../components/OneiHero";
import OneiShelf from "../components/OneiShelf";
import { inject } from "@vercel/analytics";

inject();

function withMediaType(list, mediaType) {
  return (Array.isArray(list) ? list : []).map((item) => ({
    ...item,
    media_type: item.media_type || mediaType,
  }));
}

function sortLatest(list) {
  return [...list].sort((a, b) => {
    const ay = Number(a.release_year) || 0;
    const by = Number(b.release_year) || 0;
    return by - ay;
  });
}

export default function Home() {
  const BASE = import.meta.env.VITE_BASE_URL;
  const SITENAME = import.meta.env.VITE_SITENAME;

  const [heroItems, setHeroItems] = useState([]);
  const [movies, setMovies] = useState([]);
  const [tvShows, setTvShows] = useState([]);
  const [loadingHero, setLoadingHero] = useState(true);
  const [loadingMovies, setLoadingMovies] = useState(true);
  const [loadingTv, setLoadingTv] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!BASE) {
      setLoadingHero(false);
      setLoadingMovies(false);
      setLoadingTv(false);
      return;
    }

    const moviesReq = axios.get(`${BASE}/api/movies`, {
      params: { sort_by: "updated_on:desc", page: 1, page_size: 60 },
    });
    const tvReq = axios.get(`${BASE}/api/tvshows`, {
      params: { sort_by: "updated_on:desc", page: 1, page_size: 60 },
    });

    Promise.all([moviesReq, tvReq])
      .then(([moviesResponse, tvResponse]) => {
        const rawMovies = moviesResponse.data?.movies || moviesResponse.data?.results || [];
        const rawTv =
          tvResponse.data?.tv_shows ||
          tvResponse.data?.tvshows ||
          tvResponse.data?.results ||
          [];
        const movieItems = withMediaType(rawMovies, "movie");
        const tvItems = withMediaType(rawTv, "tv");

        setMovies(movieItems);
        setTvShows(tvItems);

        const heroMovies = movieItems.filter((item) => item.backdrop);
        const heroTv = tvItems.filter((item) => item.backdrop);
        const interleaved = [];
        const maxLen = Math.max(heroMovies.length, heroTv.length);
        for (let i = 0; i < maxLen; i += 1) {
          if (heroMovies[i]) interleaved.push(heroMovies[i]);
          if (heroTv[i]) interleaved.push(heroTv[i]);
        }
        setHeroItems(interleaved.slice(0, 8));
      })
      .catch((error) => {
        console.error("Error fetching home content:", error);
        setHeroItems([]);
        setMovies([]);
        setTvShows([]);
      })
      .finally(() => {
        setLoadingHero(false);
        setLoadingMovies(false);
        setLoadingTv(false);
      });
  }, [BASE]);

  const allItems = useMemo(() => [...movies, ...tvShows], [movies, tvShows]);
  const trending = useMemo(
    () =>
      [...allItems]
        .sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0))
        .slice(0, 24),
    [allItems]
  );
  const latest = useMemo(() => sortLatest(allItems).slice(0, 24), [allItems]);

  return (
    <div className="onei-home">
      <SEO
        title={SITENAME}
        description={`Discover a world of entertainment where every show, movie, and exclusive content takes you on a journey beyond the screen. ${SITENAME}`}
        name={SITENAME}
        type="text/html"
        keywords="watch movies online, watch hd movies, watch series online, streaming movies, free tv shows, PboxTV"
        link={`https://${SITENAME}.com`}
      />

      <OneiHero items={heroItems} isLoading={loadingHero} />

      <main className="mx-auto w-full max-w-[1540px] px-4 pb-16 md:px-8 lg:px-10">
        <div className="mb-8 mt-8 flex items-center justify-between gap-4 border-b border-white/[0.06] pb-3">
          <span className="text-[0.62rem] font-medium uppercase tracking-[0.28em] text-white/35">
            Your worlds, in focus
          </span>
          <span className="hidden items-center gap-2 text-[0.62rem] text-white/35 sm:flex">
            Available on PboxTV
            <span className="h-1 w-1 rounded-full bg-[#ffcf5b]" />
            <span className="rounded-lg border border-white/10 px-2.5 py-1 text-white/55">
              Filters
            </span>
          </span>
        </div>

        <div className="space-y-12">
          <OneiShelf
            id="trending"
            title="Trending now"
            subtitle="Most watched across PboxTV"
            icon={BiTrendingUp}
            items={trending}
            isLoading={loadingMovies || loadingTv}
          />

          <OneiShelf
            id="tv-shows"
            title="TV shows"
            subtitle="Trending this week"
            icon={BsTv}
            items={tvShows}
            isLoading={loadingTv}
            viewAllLink="/Series"
          />

          <OneiShelf
            id="movies"
            title="Movies"
            subtitle="Trending this week"
            icon={BiSolidMovie}
            items={movies}
            isLoading={loadingMovies}
            viewAllLink="/Movies"
          />

          <OneiShelf
            id="latest"
            title="Latest updates"
            subtitle="Fresh additions to the library"
            icon={BiListUl}
            items={latest}
            isLoading={loadingMovies || loadingTv}
          />

          <OneiShelf
            id="top-rated"
            title="Top rated"
            subtitle="Highest rated titles"
            icon={BiStar}
            items={trending}
            isLoading={loadingMovies || loadingTv}
          />
        </div>
      </main>
    </div>
  );
}
