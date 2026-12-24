import { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import {
  BiBookmark,
  BiChevronLeft,
  BiChevronRight,
  BiStar,
} from "react-icons/bi";
import { getFromStorage, saveToStorage } from "../utils/helpers";
import posterPlaceholder from "../assets/images/poster-placeholder.png";

function detailLink(item) {
  const isMovie =
    item?.media_type === "movie" ||
    item?.media_type === "Movie" ||
    String(item?.type || "").toLowerCase() === "movie";
  return `${isMovie ? "/mov" : "/ser"}/${item?.tmdb_id || item?.id}`;
}

function genresOf(item) {
  if (!item?.genres) return [];
  if (Array.isArray(item.genres)) {
    return item.genres
      .map((g) => (typeof g === "object" ? g.name || g.genre || "" : g))
      .filter(Boolean);
  }
  if (typeof item.genres === "string") {
    return item.genres.split(",").map((g) => g.trim()).filter(Boolean);
  }
  return [];
}

function languageOf(item) {
  if (Array.isArray(item?.languages) && item.languages.length > 0) {
    return item.languages[0];
  }
  if (typeof item?.languages === "string" && item.languages) {
    return item.languages.split(",")[0].trim();
  }
  return "EN";
}

function ShelfCard({ item }) {
  const [favorite, setFavorite] = useState(false);

  useEffect(() => {
    const check = () => {
      const favorites = getFromStorage("favorites", []);
      setFavorite(favorites.some((fav) => fav.tmdb_id === item.tmdb_id));
    };
    check();
    window.addEventListener("favoritesUpdated", check);
    window.addEventListener("storage", check);
    return () => {
      window.removeEventListener("favoritesUpdated", check);
      window.removeEventListener("storage", check);
    };
  }, [item.tmdb_id]);

  const toggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const favorites = getFromStorage("favorites", []);
    const exists = favorites.some((fav) => fav.tmdb_id === item.tmdb_id);
    const next = exists
      ? favorites.filter((fav) => fav.tmdb_id !== item.tmdb_id)
      : [
          {
            tmdb_id: item.tmdb_id,
            title: item.title,
            poster: item.poster,
            release_year: item.release_year,
            media_type: item.media_type || "movie",
          },
          ...favorites,
        ];
    saveToStorage("favorites", next);
    setFavorite(!exists);
    window.dispatchEvent(new CustomEvent("favoritesUpdated"));
  };

  const genres = genresOf(item);
  const genre = genres[0];

  return (
    <div className="onei-card group">
      <Link to={detailLink(item)} className="block">
        <div className="onei-card-poster relative overflow-hidden rounded-lg">
          <img
            src={item.poster || posterPlaceholder}
            alt={item.title || ""}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25" />

          {item.release_year && (
            <span className="absolute left-2 top-2 rounded bg-black/70 px-1.5 py-0.5 text-[0.58rem] font-medium text-white/90 backdrop-blur-sm">
              {item.release_year}
            </span>
          )}

          <button
            type="button"
            onClick={toggleFavorite}
            className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-md bg-black/60 text-white/80 backdrop-blur-sm transition hover:bg-black/80 hover:text-[#ffcf5b]"
            aria-label={favorite ? "Remove from My List" : "Add to My List"}
          >
            <BiBookmark className={favorite ? "text-[#ffcf5b]" : "text-white/80"} />
          </button>

          <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[0.62rem] font-semibold text-white backdrop-blur-sm">
            <BiStar className="text-[#ffcf5b]" />
            {item.rating ? Number(item.rating).toFixed(1) : "—"}
          </div>

          {genre && (
            <span className="absolute bottom-2 right-2 max-w-[80px] truncate rounded-md bg-white/10 px-1.5 py-0.5 text-[0.55rem] font-medium text-white/80 backdrop-blur-sm">
              {genre}
            </span>
          )}
        </div>

        <div className="mt-2 px-0.5">
          <h3 className="line-clamp-1 text-[0.78rem] font-semibold text-white transition group-hover:text-[#ffcf5b]">
            {item.title}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-[0.62rem] text-white/45">
            {item.release_year || "—"} · {languageOf(item)} ·{" "}
            {detailLink(item).startsWith("/mov") ? "Movie" : "TV"}
          </p>
        </div>
      </Link>
    </div>
  );
}

ShelfCard.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    tmdb_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    title: PropTypes.string,
    poster: PropTypes.string,
    release_year: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    media_type: PropTypes.string,
    type: PropTypes.string,
    rating: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    genres: PropTypes.oneOfType([PropTypes.array, PropTypes.string]),
    languages: PropTypes.oneOfType([PropTypes.array, PropTypes.string]),
  }),
};

export default function OneiShelf({
  id,
  title,
  subtitle = "Trending this week",
  icon: Icon,
  items = [],
  isLoading,
  viewAllLink,
}) {
  const [sortMode, setSortMode] = useState("trending");
  const scrollerRef = useRef(null);

  const sorted = useMemo(() => {
    const valid = (Array.isArray(items) ? items : []).filter(Boolean);
    if (sortMode === "latest") {
      return [...valid].sort(
        (a, b) => (Number(b.release_year) || 0) - (Number(a.release_year) || 0)
      );
    }
    if (sortMode === "rating") {
      return [...valid].sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
    }
    return valid;
  }, [items, sortMode]);

  const scrollBy = (dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(320, el.clientWidth * 0.75), behavior: "smooth" });
  };

  return (
    <section id={id} className="onei-shelf">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            {Icon && (
              <span className="flex h-7 w-7 items-center justify-center rounded-md text-[#ffcf5b]">
                <Icon className="text-xl" />
              </span>
            )}
            <h2 className="text-[1.25rem] font-semibold tracking-tight text-white">
              {title}
            </h2>
            <span className="text-[0.68rem] text-white/35">{sorted.length}</span>
          </div>
          <p className="mt-0.5 text-[0.68rem] text-white/40">{subtitle}</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-[0.68rem]">
            {[
              { key: "trending", label: "Trending" },
              { key: "latest", label: "Latest" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSortMode(tab.key)}
                className={`rounded-md px-2.5 py-1.5 transition ${
                  sortMode === tab.key
                    ? "bg-white/[0.07] text-[#ffcf5b]"
                    : "text-white/45 hover:text-white/75"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {viewAllLink && (
            <Link
              to={viewAllLink}
              className="hidden items-center gap-1 text-[0.68rem] text-white/45 transition hover:text-white sm:flex"
            >
              View all →
            </Link>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="w-[150px] shrink-0 sm:w-[172px]">
              <div className="onei-skeleton aspect-[2/3] w-full rounded-lg" />
              <div className="onei-skeleton mt-2 h-3 w-4/5 rounded" />
              <div className="onei-skeleton mt-1.5 h-2.5 w-2/3 rounded" />
            </div>
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-10 text-center text-sm text-white/40">
          Nothing here yet.
        </div>
      ) : (
        <div className="relative">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            className="onei-shelf-arrow left-0 hidden md:flex"
            aria-label={`Scroll ${title} left`}
          >
            <BiChevronLeft />
          </button>
          <div
            ref={scrollerRef}
            className="flex gap-3 overflow-x-auto scroll-smooth pb-1 scrollbar-hide sm:gap-4"
          >
            {sorted.map((item, i) => (
              <div
                key={`${item.tmdb_id || item.id || i}-${item.title}`}
                className="w-[132px] shrink-0 sm:w-[150px] lg:w-[168px]"
              >
                <ShelfCard item={item} />
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            className="onei-shelf-arrow right-0 hidden md:flex"
            aria-label={`Scroll ${title} right`}
          >
            <BiChevronRight />
          </button>
        </div>
      )}
    </section>
  );
}

OneiShelf.propTypes = {
  id: PropTypes.string,
  title: PropTypes.string,
  subtitle: PropTypes.string,
  icon: PropTypes.elementType,
  items: PropTypes.array,
  isLoading: PropTypes.bool,
  viewAllLink: PropTypes.string,
};
