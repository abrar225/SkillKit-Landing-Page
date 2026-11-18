"use client";
import { useState } from "react";
import manifest from "@/lib/media-manifest.json";

type Media = {
  logo?: string;
  banner?: string;
  sourceUrl: string;
  siteName?: string;
};
const media = manifest as {
  skills: Record<string, Media>;
  resources: Record<string, Media>;
};
export function sourceMedia(kind: "skills" | "resources", id: string) {
  return media[kind][id];
}
export function SourceLogo({
  src,
  name,
  className = "",
}: {
  src?: string;
  name: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={`source-logo ${className}`} title={name}>
      {src && !failed ? (
        <img
          src={src}
          alt={`${name} logo`}
          width={44}
          height={44}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span
          className="brand-fallback"
          aria-label={`${name}; source logo unavailable`}
        >
          {name
            .replace(/[^a-z0-9]/gi, "")
            .slice(0, 2)
            .toUpperCase()}
        </span>
      )}
    </span>
  );
}
export function CatalogArtwork({
  kind,
  id,
  name,
  label,
}: {
  kind: "skills" | "resources";
  id: string;
  name: string;
  label: string;
}) {
  const entry = sourceMedia(kind, id);
  const [failed, setFailed] = useState(false);
  // Conversation screenshots in this collection's OG image are not useful skill identity artwork.
  const showBanner = !entry?.sourceUrl.includes(
    "asgeirtj/system_prompts_leaks",
  );
  const variant =
    [...id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 4;
  return (
    <div className={`catalog-artwork artwork-${variant}`}>
      <div className="artwork-fallback" aria-hidden="true">
        <span className="artwork-orbit" />
        <span className="artwork-letter">
          {name.replace(/[^a-z0-9]/gi, "").slice(0, 1)}
        </span>
        <span className="artwork-cross">+</span>
        <span className="artwork-caption">{label}</span>
      </div>
      {entry?.banner && showBanner && !failed && (
        <img
          className="catalog-banner"
          src={entry.banner}
          alt={`${name} source banner`}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
      <span className="artwork-open" aria-hidden="true">
        ↗
      </span>
    </div>
  );
}
