import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import {
  BiChevronLeft,
  BiChevronRight,
  BiDownload,
  BiPause,
  BiPlay,
  BiStar,
} from "react-icons/bi";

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
      .filter(Boolean)
      .slice(0, 3);
  }
  if (typeof item.genres === "string") {
    return item.genres
      .split(",")
      .map((g) => g.trim())
      .filter(Boolean)
      .slice(0, 3);
  }
  return [];
}

export default function OneiHero({ items = [], isLoading }) {  const slides = useMemo(
    () => (Array.isArray(items) ? items.filter((item) => item?.backdrop) : []),
    [items]
  );
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (index >= slides.length) setIndex(0);
  }, [slides.length, index]);

  useEffect(() => {
    if (slides.length <= 1 || paused) return undefined;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length, paused]);

  const current = slides[index];

  if (isLoading) {
    return (
      <section id="featured" className="onei-hero onei-hero-loading">
        <div className="onei-hero-shimmer" />
      </section>
    );
  }

  if (!current) {
    return (
      <section id="featured" className="onei-hero onei-hero-empty">
        <div className="relative z-10 px-6 py-24 md:px-12">
          <p className="text-xs uppercase tracking-[0.25em] text-[#ffcf5b]">In focus</p>
          <h1 className="onei-serif mt-3 text-4xl font-semibold text-white md:text-6xl">
            Find your next story
          </h1>
          <p className="mt-4 max-w-lg text-sm text-white/60">
            Browse movies and TV shows from your PboxTV library.
          </p>
        </div>
      </section>
    );
  }

  const genres = genresOf(current);
  const link = detailLink(current);
  const isMovie = link.startsWith("/mov");
  const thumbSlides = slides.slice(0, 6);

  const goPrev = () => {
    setIndex((i) => (i - 1 + slides.length) % slides.length);
    setPaused(true);
  };
  const goNext = () => {
    setIndex((i) => (i + 1) % slides.length);
    setPaused(true);
  };

  return (
    <section id="featured" className="onei-hero">
      <div
        className="onei-hero-backdrop"
        style={{ backgroundImage: `url(${current.backdrop})` }}
      />
      <div className="onei-hero-overlay" />
      <div className="relative z-10 flex min-h-[540px] flex-col justify-end px-4 pb-8 pt-20 md:px-8 lg:min-h-[610px] lg:px-10">
        <div className="flex flex-1 items-center">
          <div className="max-w-[660px] pb-4 lg:pb-10">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/15 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-white/75">
                In focus
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-white/70">
                {isMovie ? "Movie" : "TV Show"}
              </span>
            </div>

            <h1 className="onei-serif onei-hero-title text-[2.6rem] font-semibold leading-[0.98] text-[#ffd6df] drop-shadow-[0_6px_30px_rgba(0,0,0,0.55)] sm:text-6xl lg:text-[4.7rem]">
              {current.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-white/75">
              {current.release_year && <span>{current.release_year}</span>}
              {genres.length > 0 && (
                <>
                  <span className="text-white/30">•</span>
                  <span>{genres.join(" · ")}</span>
                </>
              )}
              {current.rating ? (
                <>
                  <span className="text-white/30">•</span>
                  <span className="inline-flex items-center gap-1 text-[#ffcf5b]">
                    <BiStar />
                    {Number(current.rating).toFixed(1)}
                  </span>
                </>
              ) : null}
              {current.runtime ? (
                <>
                  <span className="text-white/30">•</span>
                  <span>
                    {Math.floor(current.runtime / 60)}h {current.runtime % 60}m
                  </span>
                </>
              ) : null}
            </div>

            {current.description && (
              <p className="mt-4 line-clamp-3 max-w-lg text-sm leading-relaxed text-white/70">
                {current.description}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to={link}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-[#071416] transition hover:bg-[#ffe4a3]"
              >
                <BiDownload className="text-lg" />
                Download
              </Link>
              <Link
                to={link}
                className="inline-flex h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-white/80 transition hover:text-white"
              >
                View title <span>→</span>
              </Link>
            </div>
          </div>
        </div>

        {/* thumbnail picker */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="hidden max-w-sm text-[0.68rem] font-medium uppercase tracking-[0.24em] text-white/45 md:block">
            Your worlds, in focus
          </div>

          <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-end lg:max-w-[760px]">
            <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto scrollbar-hide">
              {thumbSlides.map((item, i) => (
                <button
                  key={`${item.tmdb_id || item.id || i}`}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={`onei-hero-thumb group relative h-[62px] w-[118px] shrink-0 overflow-hidden rounded-md border text-left transition ${
                    i === index
                      ? "border-[#ffcf5b] shadow-[0_0_0_1px_rgba(255,207,91,0.35)]"
                      : "border-white/15 opacity-75 hover:opacity-100"
                  }`}
                  style={{ backgroundImage: `url(${item.backdrop})` }}
                  title={item.title}
                >
                  <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                  <span className="absolute bottom-1.5 left-2 right-2 truncate text-[0.65rem] font-semibold text-white">
                    {item.title}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2">
              <button
                type="button"
                onClick={goPrev}
                className="onei-icon-btn"
                aria-label="Previous featured title"
              >
                <BiChevronLeft />
              </button>
              <span className="min-w-[42px] text-center text-xs font-medium text-white/70">
                {index + 1} / {slides.length}
              </span>
              <button
                type="button"
                onClick={goNext}
                className="onei-icon-btn"
                aria-label="Next featured title"
              >
                <BiChevronRight />
              </button>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="onei-icon-btn"
                aria-label={paused ? "Play featured rotation" : "Pause featured rotation"}
              >
                {paused ? <BiPlay /> : <BiPause />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

OneiHero.propTypes = {
  items: PropTypes.array,
  isLoading: PropTypes.bool,
};
