import type { GameRecord } from "../sync/types";
import {
  formatPlatforms,
  formatPrice,
  formatReleaseDate,
  hasDiscount,
} from "../lib/game-format";
import "./GameCard.css";

type GameCardProps = {
  game: GameRecord;
};

function metascoreTone(score: number): "high" | "mid" | "low" {
  if (score >= 75) {
    return "high";
  }

  if (score >= 50) {
    return "mid";
  }

  return "low";
}

export function GameCard({ game }: GameCardProps) {
  const priceLabel = formatPrice(game.price);
  const originalPriceLabel = hasDiscount(game) ? formatPrice(game.originalPrice) : null;
  const releaseLabel = formatReleaseDate(game.releaseDate);

  return (
    <li className="game-card">
      <a className="card-link" href={game.storeUrl} target="_blank" rel="noopener noreferrer">
        <div className="cover-wrap">
          {game.coverUrl ? (
            <img
              className="cover"
              src={game.coverUrl}
              alt=""
              loading="lazy"
              width={320}
              height={400}
            />
          ) : (
            <div className="cover cover-placeholder" aria-hidden="true" />
          )}
          {hasDiscount(game) ? (
            <span className="discount-badge">-{game.discountPercent}%</span>
          ) : null}
        </div>

        <div className="card-body">
          <div className="card-header">
            <h2 className="game-title">{game.name}</h2>
            <div className="card-meta">
              <p className="platform">{formatPlatforms(game.platforms)}</p>
              {game.metascore != null ? (
                <span
                  className={`metascore metascore-${metascoreTone(game.metascore)}`}
                  aria-label={`Metascore ${game.metascore}`}
                >
                  {game.metascore}
                </span>
              ) : null}
            </div>
          </div>

          <div className="badges" aria-label="Türkçe destek">
            {game.turkishDubbing ? <span className="badge badge-dubbing">Dublaj</span> : null}
            {game.turkishSubtitles ? <span className="badge badge-subtitles">Altyazı</span> : null}
          </div>

          {priceLabel ? (
            <p className="price-row">
              <span className="price">{priceLabel}</span>
              {originalPriceLabel ? <span className="original-price">{originalPriceLabel}</span> : null}
            </p>
          ) : null}

          {releaseLabel ? <p className="release-date">Çıkış: {releaseLabel}</p> : null}

          {game.genres.length > 0 ? (
            <ul className="genre-list" aria-label="Tür etiketleri">
              {game.genres.map((genre) => (
                <li key={genre}>
                  <span className="genre-tag">{genre}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </a>
    </li>
  );
}
