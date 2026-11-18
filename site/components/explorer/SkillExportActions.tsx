"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownToLine, ArrowUpRight, Layers2, Terminal } from "lucide-react";
import { recordSkillView } from "@/lib/catalog";
import { CopyButton } from "@/components/ui/CopyButton";

const targets = [
  { id: "claude", label: "Claude", destination: ".claude/skills" },
  { id: "cursor", label: "Cursor", destination: ".cursor/skills" },
  {
    id: "antigravity",
    label: "Antigravity",
    destination: ".gemini/config/skills",
  },
  { id: "agents", label: "Other agents", destination: ".agents/skills" },
] as const;

export function SkillExportActions({ id, slug }: { id: string; slug: string }) {
  const [target, setTarget] = useState<string>("claude");
  const [manualOpen, setManualOpen] = useState(false);
  const [instructions, setInstructions] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!manualOpen || instructions !== null) return;
    const controller = new AbortController();
    fetch(`/api/skill?id=${encodeURIComponent(id)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok)
          throw new Error(
            "Could not load source Markdown. Try opening the original files.",
          );
        return response.json();
      })
      .then((detail) => {
        setInstructions(detail.instructions);
        setError(null);
      })
      .catch((error) => {
        if (error.name !== "AbortError") setError(error.message);
      });
    return () => controller.abort();
  }, [id, manualOpen, instructions]);
  const selected = targets.find((entry) => entry.id === target) ?? targets[0];
  const command = `node bin/vibe-skills.js export --target ${selected.id} --ids ${id}`;
  return (
    <section
      className="detail-export"
      id="detail-export"
      aria-labelledby="detail-export-title"
    >
      <p className="detail-rail-label">
        <ArrowDownToLine size={15} /> Add to your workflow
      </p>
      <h2 id="detail-export-title">Take this skill with you.</h2>
      <label className="detail-target-label" htmlFor="skill-export-target">
        Your agent
      </label>
      <select
        id="skill-export-target"
        value={target}
        onChange={(event) => setTarget(event.target.value)}
      >
        {targets.map((entry) => (
          <option key={entry.id} value={entry.id}>
            {entry.label}
          </option>
        ))}
      </select>
      <p className="detail-export-command">
        <Terminal size={14} />
        <code>{command}</code>
      </p>
      <CopyButton
        value={command}
        label="Copy export command"
        className="detail-copy-command"
      />
      <p className="detail-export-note">
        Run from the library checkout. The CLI copies files into{" "}
        <code>
          {selected.destination}/{slug}
        </code>{" "}
        relative to your current directory. Add{" "}
        <code>--out /path/to/project</code> to choose another project.
      </p>
      <details
        className="detail-manual-copy"
        onToggle={(event) => setManualOpen(event.currentTarget.open)}
      >
        <summary>Prefer the instructions only?</summary>
        <p>Copy the full source Markdown, including its frontmatter.</p>
        {instructions !== null ? (
          <CopyButton value={instructions} label="Copy SKILL.md" />
        ) : (
          <p role="status">{error ?? "Loading source Markdown…"}</p>
        )}
      </details>
    </section>
  );
}

export function SkillSourceArtwork({
  repository,
  owner,
  sourceUrl,
  media,
}: {
  repository: string;
  owner: string;
  sourceUrl: string;
  media?: { logo?: string; banner?: string };
}) {
  const [bannerFailed, setBannerFailed] = useState(false);
  const showBanner = repository !== "asgeirtj/system_prompts_leaks";
  const [logoFailed, setLogoFailed] = useState(false);
  return (
    <figure className="detail-banner">
      <span className="detail-source-word" aria-hidden="true">
        {repository.split("/")[1]}
      </span>
      {media?.banner && showBanner && !bannerFailed && (
        <img
          className="detail-banner-image"
          src={media.banner}
          alt={`${repository} repository preview`}
          onError={() => setBannerFailed(true)}
          fetchPriority="high"
        />
      )}
      <figcaption
        className={`detail-banner-caption ${!media?.banner || bannerFailed ? "detail-banner-fallback" : ""}`}
      >
        {media?.logo && !logoFailed ? (
          <img
            className="detail-source-logo"
            src={media.logo}
            alt={`${owner} source avatar`}
            width={64}
            height={64}
            onError={() => setLogoFailed(true)}
          />
        ) : (
          <Layers2
            className="detail-source-logo"
            size={40}
            aria-hidden="true"
          />
        )}
        <p>
          Source collection<strong>{repository}</strong>
        </p>
        <a
          href={sourceUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${repository} source collection`}
        >
          <ArrowUpRight size={23} />
        </a>
      </figcaption>
    </figure>
  );
}

export function SkillVisitRecorder({ id }: { id: string }) {
  const recorded = useRef<string | null>(null);
  useEffect(() => {
    if (recorded.current !== id) {
      recorded.current = id;
      recordSkillView(id);
    }
  }, [id]);
  return null;
}
