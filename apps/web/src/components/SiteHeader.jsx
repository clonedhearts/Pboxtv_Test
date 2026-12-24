import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BiHomeAlt2,
  BiSolidMovie,
  BiStar,
  BiBookmark,
  BiUser,
  BiPlay,
  BiMenu,
  BiListUl,
} from "react-icons/bi";
import { BsTv } from "react-icons/bs";
import { FiSearch } from "react-icons/fi";
import { IoClose } from "react-icons/io5";
import { getFromStorage } from "../utils/helpers";
import { APP_CONFIG } from "../config/constants";
import posterPlaceholder from "../assets/images/poster-placeholder.png";

const CATEGORIES = [
  { label: "Home", to: "/", icon: BiHomeAlt2 },
  { label: "TV Shows", to: "/Series", icon: BsTv },
  { label: "Movies", to: "/Movies", icon: BiSolidMovie },
  { label: "Trending", to: "/#trending", icon: BiStar },
  { label: "Latest", to: "/#latest", icon: BiListUl },
];

function itemLink(item) {
  const isMovie =
    item?.media_type === "movie" ||
    item?.media_type === "Movie" ||
    String(item?.type || "").toLowerCase() === "movie";
  return `${isMovie ? "/mov" : "/ser"}/${item?.tmdb_id || item?.id}`;
}

export default function SiteHeader() {
  const BASE = import.meta.env.VITE_BASE_URL;
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [favorites, setFavorites] = useState(() => getFromStorage("favorites", []));
  const searchWrapRef = useRef(null);
  const favWrapRef = useRef(null);

  useEffect(() => {
    const syncFavorites = () => setFavorites(getFromStorage("favorites", []));
    window.addEventListener("favoritesUpdated", syncFavorites);
    window.addEventListener("storage", syncFavorites);
    return () => {
      window.removeEventListener("favoritesUpdated", syncFavorites);
      window.removeEventListener("storage", syncFavorites);
    };
  }, []);

  useEffect(() => {
    const close = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
      if (favWrapRef.current && !favWrapRef.current.contains(e.target)) {
        setFavoritesOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
    setFavoritesOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const q = query.trim();
    if (!q || !BASE) {
      setResults([]);
      setLoading(false);
      return;
    }
    const timer = setTimeout(() => {
      setLoading(true);
      fetch(`${BASE}/api/search/?query=${encodeURIComponent(q)}&page=1`)
        .then((res) => res.json())
        .then((data) => {
          setResults(Array.isArray(data?.results) ? data.results.slice(0, 8) : []);
          setLoading(false);
        })
        .catch(() => {
          setResults([]);
          setLoading(false);
        });
    }, 300);
    return () => clearTimeout(timer);
  }, [query, BASE]);

  const submitSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setSearchOpen(false);
    navigate(`/search/${encodeURIComponent(q)}`);
  };

  const scrollToFeatured = () => {
    document.getElementById("featured")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="onei-header sticky top-0 z-[100] w-full text-white">
      <div className="onei-header-inner">
        {/* top row */}
        <div className="flex items-center gap-3 px-4 py-3 md:px-8 lg:gap-8">
          <Link to="/" className="flex shrink-0 items-center gap-2 select-none">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ffcf5b] text-[#071416] shadow-[0_0_24px_rgba(255,207,91,0.25)]">
              <BiPlay className="text-2xl translate-x-[1px]" />
            </span>
            <span className="onei-logo-text text-[1.55rem] font-black tracking-tight">
              Pbox<span className="text-[#ffcf5b]">TV</span>
            </span>
          </Link>

          <div ref={searchWrapRef} className="relative hidden flex-1 justify-center lg:flex">
            <form onSubmit={submitSearch} className="relative w-full max-w-[470px]">
              <FiSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-white/50" />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                placeholder="Search titles, worlds..."
                className="h-10 w-full rounded-xl border border-white/10 bg-white/[0.045] pl-11 pr-14 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-[#ffcf5b]/50 focus:bg-white/[0.07]"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-white/10 px-1.5 py-0.5 text-[0.62rem] text-white/40">
                Enter
              </span>
            </form>

            {searchOpen && query.trim() && (
              <div className="onei-dropdown absolute left-1/2 top-12 z-[120] w-full max-w-[470px] -translate-x-1/2 overflow-hidden rounded-xl">
                {loading ? (
                  <div className="px-4 py-4 text-sm text-white/50">Searching...</div>
                ) : results.length === 0 ? (
                  <div className="px-4 py-4 text-sm text-white/50">No titles found</div>
                ) : (
                  results.map((item) => (
                    <Link
                      key={`${item.tmdb_id || item.id}-${item.title}`}
                      to={itemLink(item)}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-3 px-3 py-2 transition hover:bg-white/[0.06]"
                    >
                      <img
                        src={item.poster || posterPlaceholder}
                        alt={item.title || ""}
                        className="h-14 w-10 rounded object-cover"
                        loading="lazy"
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-white">
                          {item.title}
                        </span>
                        <span className="text-xs text-white/45">
                          {item.release_year || "—"} ·{" "}
                          {item.media_type === "movie" ? "Movie" : "TV"}
                        </span>
                      </span>
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={scrollToFeatured}
              className="hidden h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-xs font-medium text-white/80 transition hover:border-[#ffcf5b]/40 hover:text-white md:flex"
            >
              <BiPlay className="text-base" />
              What to watch
            </button>

            <div ref={favWrapRef} className="relative hidden sm:block">
              <button
                onClick={() => setFavoritesOpen((v) => !v)}
                className="flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-xs font-medium text-white/80 transition hover:border-[#ffcf5b]/40 hover:text-white"
                title="My List"
              >
                <BiBookmark className="text-base" />
                <span className="hidden lg:inline">My List</span>
                <span className="rounded-md bg-[#ffcf5b] px-1.5 py-0.5 text-[0.65rem] font-bold text-[#071416]">
                  {favorites.length}
                </span>
              </button>

              {favoritesOpen && (
                <div className="onei-dropdown absolute right-0 top-12 z-[120] w-80 overflow-hidden rounded-xl">
                  <div className="border-b border-white/10 px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#ffcf5b]">
                    My List
                  </div>
                  {favorites.length === 0 ? (
                    <div className="px-4 py-5 text-sm text-white/50">
                      Nothing saved yet. Tap the bookmark on a poster.
                    </div>
                  ) : (
                    <div className="max-h-80 overflow-y-auto">
                      {favorites.slice(0, 12).map((item) => (
                        <Link
                          key={`${item.tmdb_id || item.id}-${item.title}`}
                          to={itemLink(item)}
                          onClick={() => setFavoritesOpen(false)}
                          className="flex items-center gap-3 px-3 py-2 transition hover:bg-white/[0.06]"
                        >
                          <img
                            src={item.poster || posterPlaceholder}
                            alt={item.title || ""}
                            className="h-14 w-10 rounded object-cover"
                            loading="lazy"
                          />
                          <span className="min-w-0">
                            <span className="block truncate text-sm text-white">{item.title}</span>
                            <span className="text-xs text-white/45">
                              {item.release_year || "—"}
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <a
              href={APP_CONFIG.TG_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-xs font-medium text-white/80 transition hover:border-[#ffcf5b]/40 hover:text-white sm:flex"
            >
              <BiUser className="text-base" />
              Sign In
            </a>

            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-xl text-white/80 lg:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <IoClose /> : <BiMenu />}
            </button>
          </div>
        </div>

        {/* category row */}
        <nav className="hidden items-center gap-1 overflow-x-auto border-t border-white/[0.06] px-4 md:px-8 lg:flex">
          {CATEGORIES.map((cat) => {
            const active =
              cat.to === "/"
                ? location.pathname === "/"
                : cat.to.startsWith("/#")
                ? false
                : location.pathname.startsWith(cat.to);
            return (
              <Link
                key={cat.label}
                to={cat.to}
                className={`onei-nav-link flex items-center gap-2 whitespace-nowrap px-3 py-3 text-[0.82rem] font-medium transition ${
                  active ? "is-active text-white" : "text-white/55 hover:text-white"
                }`}
              >
                <cat.icon className="text-base" />
                {cat.label}
              </Link>
            );
          })}
          <span className="ml-auto flex items-center gap-2 py-3 text-xs text-white/45">
            Explore all
            <span className="text-white/70">⌄</span>
          </span>
        </nav>

        {/* mobile menu */}
        {mobileOpen && (
          <div className="onei-mobile-menu border-t border-white/10 px-4 pb-4 pt-3 lg:hidden">
            <form onSubmit={submitSearch} className="relative mb-3">
              <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search titles..."
                className="h-10 w-full rounded-xl border border-white/10 bg-white/[0.05] pl-10 pr-3 text-sm text-white outline-none placeholder:text-white/40"
              />
            </form>
            <div className="grid grid-cols-2 gap-1">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.label}
                  to={cat.to}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/75 hover:bg-white/[0.06] hover:text-white"
                >
                  <cat.icon className="text-base" />
                  {cat.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
