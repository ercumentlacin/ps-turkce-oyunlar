import { useEffect, useMemo, useState } from "react";
import type { GameRecord } from "../sync/types";
import { formatSyncedAt } from "../lib/game-format";
import {
  collectGenres,
  DEFAULT_FILTER_STATE,
  filterAndSortGames,
  filterStateToSearchParams,
  parseFilterStateFromSearchParams,
  type GameFilterState,
  type PlatformFilter,
  type SortMode,
  type TurkishSupportFilter,
} from "../lib/game-filters";
import { GameCard } from "./GameCard";
import "./GameCatalog.css";

type GameCatalogProps = {
  games: GameRecord[];
  syncedAt: string;
  totalGameCount: number;
};

function readFilterStateFromUrl(): GameFilterState {
  if (typeof window === "undefined") {
    return DEFAULT_FILTER_STATE;
  }

  return parseFilterStateFromSearchParams(new URLSearchParams(window.location.search));
}

function syncUrlWithFilterState(state: GameFilterState): void {
  const params = filterStateToSearchParams(state);
  const query = params.toString();
  const nextUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
  window.history.replaceState(null, "", nextUrl);
}

export function GameCatalog({ games, syncedAt, totalGameCount }: GameCatalogProps) {
  const [filters, setFilters] = useState<GameFilterState>(readFilterStateFromUrl);
  const availableGenres = useMemo(() => collectGenres(games), [games]);
  const visibleGames = useMemo(() => filterAndSortGames(games, filters), [games, filters]);

  useEffect(() => {
    syncUrlWithFilterState(filters);
  }, [filters]);

  function updateFilters(patch: Partial<GameFilterState>): void {
    setFilters((current) => ({ ...current, ...patch }));
  }

  function toggleGenre(genre: string): void {
    setFilters((current) => {
      const genres = current.genres.includes(genre)
        ? current.genres.filter((value) => value !== genre)
        : [...current.genres, genre];

      return { ...current, genres };
    });
  }

  return (
    <div className="game-catalog">
      <section className="catalog-meta" aria-live="polite">
        <p>
          <strong>{visibleGames.length}</strong> oyun
          {visibleGames.length !== totalGameCount ? ` (${totalGameCount} toplam)` : ""}
        </p>
        <p className="synced-at">
          Son güncelleme:{" "}
          <time dateTime={syncedAt}>{formatSyncedAt(syncedAt)}</time>
        </p>
      </section>

      <section className="catalog-controls" aria-label="Arama ve filtreler">
        <label className="control-field control-search">
          <span className="control-label">Ara</span>
          <input
            type="search"
            value={filters.search}
            onChange={(event) => updateFilters({ search: event.target.value })}
            placeholder="Oyun adı..."
            autoComplete="off"
          />
        </label>

        <label className="control-field">
          <span className="control-label">Platform</span>
          <select
            value={filters.platform}
            onChange={(event) => updateFilters({ platform: event.target.value as PlatformFilter })}
          >
            <option value="all">Tümü</option>
            <option value="ps4">PS4</option>
            <option value="ps5">PS5</option>
            <option value="both">Her ikisi</option>
          </select>
        </label>

        <label className="control-field">
          <span className="control-label">Türkçe destek</span>
          <select
            value={filters.turkishSupport}
            onChange={(event) =>
              updateFilters({ turkishSupport: event.target.value as TurkishSupportFilter })
            }
          >
            <option value="all">Tümü</option>
            <option value="dubbing">Yalnızca dublaj</option>
            <option value="subtitles">Yalnızca altyazı</option>
            <option value="both">İkisi de</option>
          </select>
        </label>

        <label className="control-field">
          <span className="control-label">Sıralama</span>
          <select
            value={filters.sort}
            onChange={(event) => updateFilters({ sort: event.target.value as SortMode })}
          >
            <option value="name">İsim (A→Z)</option>
            <option value="price-asc">Fiyat (artan)</option>
            <option value="price-desc">Fiyat (azalan)</option>
            <option value="release">Çıkış tarihi (yeni→eski)</option>
            <option value="discount">İndirim % (yüksek→düşük)</option>
            <option value="metascore">Metascore (yüksek→düşük)</option>
          </select>
        </label>
      </section>

      {availableGenres.length > 0 ? (
        <fieldset className="genre-filter">
          <legend>Tür</legend>
          <div className="genre-options">
            {availableGenres.map((genre) => {
              const selected = filters.genres.includes(genre);
              return (
                <label key={genre} className={`genre-option${selected ? " is-selected" : ""}`}>
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => toggleGenre(genre)}
                  />
                  <span>{genre}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {visibleGames.length > 0 ? (
        <ul className="game-grid">
          {visibleGames.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </ul>
      ) : (
        <p className="empty-state">Filtrelere uyan oyun bulunamadı.</p>
      )}
    </div>
  );
}
