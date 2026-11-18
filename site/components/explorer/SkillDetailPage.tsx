import Link from "next/link";
import mediaManifest from "@/lib/media-manifest.json";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  FileCode2,
  GitCommitHorizontal,
  Layers2,
  Scale,
} from "lucide-react";
import type { ReactNode } from "react";
import { isValidElement, Children } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { domainNames, formatDate, skillTitle } from "@/lib/catalog";
import type { SkillDetail } from "@/lib/registry";
import {
  SkillExportActions,
  SkillSourceArtwork,
  SkillVisitRecorder,
} from "./SkillExportActions";

function stripFrontmatter(markdown: string) {
  const match = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/.exec(markdown);
  return match ? markdown.slice(match[0].length) : markdown;
}

function textContent(children: ReactNode): string {
  return Children.toArray(children)
    .map((child) =>
      typeof child === "string" || typeof child === "number"
        ? String(child)
        : isValidElement<{ children?: ReactNode }>(child)
          ? textContent(child.props.children)
          : "",
    )
    .join("");
}

function headingId(children: ReactNode) {
  return textContent(children)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function sourceField(
  provenance: Record<string, unknown> | null,
  key: string,
  fallback: string,
) {
  return typeof provenance?.[key] === "string"
    ? (provenance[key] as string)
    : fallback;
}

export function SkillDetailPage({ detail }: { detail: SkillDetail }) {
  const { skill, instructions, provenance } = detail;
  const upstream = skill.upstream;
  const repository =
    upstream?.repo && /^[\w.-]+\/[\w.-]+$/.test(upstream.repo)
      ? upstream.repo
      : "abrar225/SkillKit";
  const owner = repository.split("/")[0];
  const repositoryUrl = `https://github.com/${repository}`;
  const sourceUrl =
    upstream?.url && upstream.path
      ? `${upstream.url}/tree/${encodeURIComponent(upstream.commit || upstream.ref || "HEAD")}/${upstream.path.split("/").map(encodeURIComponent).join("/")}`
      : `https://github.com/abrar225/SkillKit/tree/main/${skill.path}`;
  const documentBase =
    upstream?.url && upstream.path
      ? `${upstream.url}/blob/${encodeURIComponent(upstream.commit || upstream.ref || "HEAD")}/${upstream.path}/`
      : `https://github.com/abrar225/SkillKit/blob/main/${skill.path}/`;
  const resolveLink = (href: string | undefined) => {
    if (
      !href ||
      href.startsWith("#") ||
      /^[a-z][a-z\d+.-]*:/i.test(href) ||
      href.startsWith("//")
    )
      return href;
    try {
      return new URL(href, documentBase).href;
    } catch {
      return href;
    }
  };
  const license = sourceField(provenance, "license", skill.license);
  const origin = sourceField(provenance, "origin", skill.origin);
  const licenseStatus = sourceField(
    provenance,
    "licenseStatus",
    skill.licenseDetail ?? "Recorded in source",
  );
  const sourceDate = sourceField(
    provenance,
    "retrievedAt",
    skill.catalogedAt ?? "",
  );
  return (
    <article className="page-wrap detail-page">
      <SkillVisitRecorder id={skill.id} />
      <nav className="detail-breadcrumbs" aria-label="Breadcrumb">
        <Link href="/skills">
          <ArrowLeft size={15} /> All skills
        </Link>
        <Link href={`/skills?category=${encodeURIComponent(skill.domain)}`}>
          {domainNames[skill.domain] ?? skill.domain}
        </Link>
        <p aria-current="page">{skill.displayName}</p>
      </nav>
      <SkillSourceArtwork
        repository={repository}
        owner={owner}
        sourceUrl={repositoryUrl}
        media={
          (
            mediaManifest.skills as Record<
              string,
              { logo?: string; banner?: string }
            >
          )[skill.id]
        }
      />
      <header className="detail-header">
        <p className="detail-domain">
          <Layers2 size={15} /> {domainNames[skill.domain] ?? skill.domain}
          {skill.featured && <em>Featured in the library</em>}
        </p>
        <h1>{skillTitle(skill.displayName)}</h1>
        <p className="detail-description">{skill.description}</p>
        <a
          href={sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="detail-source-link"
        >
          View source <ArrowUpRight size={15} />
        </a>
      </header>
      <section className="detail-facts" aria-label="Skill metadata">
        <dl>
          <dt>
            <Scale size={15} /> License
          </dt>
          <dd>{license}</dd>
        </dl>
        <dl>
          <dt>
            <FileCode2 size={15} /> Files
          </dt>
          <dd>{skill.files}</dd>
        </dl>
        <dl>
          <dt>
            <CalendarDays size={15} /> Catalog retrieval
          </dt>
          <dd>
            {sourceDate ? (
              <time dateTime={sourceDate}>{formatDate(sourceDate)}</time>
            ) : (
              "Not recorded"
            )}
          </dd>
        </dl>
        <dl>
          <dt>
            <Layers2 size={15} /> Origin
          </dt>
          <dd>{origin.replace(/-/g, " ")}</dd>
        </dl>
      </section>
      <section className="detail-body">
        <section
          className="detail-instructions"
          id="detail-instructions"
          aria-labelledby="detail-instructions-title"
        >
          <header className="detail-reading-heading">
            <h2 id="detail-instructions-title">The instructions</h2>
            <p>Complete SKILL.md</p>
          </header>
          <section className="prose-skill detail-markdown">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                a: ({ node: _node, href, ...props }) => (
                  <a
                    {...props}
                    href={resolveLink(href)}
                    target={href?.startsWith("#") ? undefined : "_blank"}
                    rel={href?.startsWith("#") ? undefined : "noreferrer"}
                  />
                ),
                h1: ({ node: _node, children, ...props }) => (
                  <h2 {...props} id={headingId(children)}>
                    {children}
                  </h2>
                ),
                h2: ({ node: _node, children, ...props }) => (
                  <h2 {...props} id={headingId(children)}>
                    {children}
                  </h2>
                ),
                h3: ({ node: _node, children, ...props }) => (
                  <h3 {...props} id={headingId(children)}>
                    {children}
                  </h3>
                ),
              }}
            >
              {stripFrontmatter(instructions)}
            </ReactMarkdown>
          </section>
        </section>
        <aside
          className="detail-context"
          aria-label="Skill export and source information"
        >
          <SkillExportActions
            id={skill.id}
            slug={skill.path.split("/").at(-1) ?? skill.name}
          />
          <section className="detail-source" id="detail-source">
            <p className="detail-rail-label">About this source</p>
            <h2>{repository}</h2>
            <dl>
              <dt>License status</dt>
              <dd>{licenseStatus}</dd>
              <dt>Skill identifier</dt>
              <dd>{skill.id}</dd>
            </dl>
            {upstream?.commit && (
              <p className="detail-commit">
                <GitCommitHorizontal size={14} />
                <code>{upstream.commit.slice(0, 12)}</code>
              </p>
            )}
            <a href={sourceUrl} target="_blank" rel="noreferrer">
              Inspect original files <ArrowUpRight size={14} />
            </a>
            {skill.capabilities.length > 0 && (
              <section className="detail-capabilities">
                <h3>Included capabilities</h3>
                <ul>
                  {skill.capabilities.map((capability) => (
                    <li key={capability}>{capability}</li>
                  ))}
                </ul>
              </section>
            )}
          </section>
          <nav className="detail-page-links" aria-label="On this page">
            <a href="#detail-instructions">Read instructions</a>
            <a href="#detail-export">Export this skill</a>
            <a href="#detail-source">Source and license</a>
          </nav>
        </aside>
      </section>
    </article>
  );
}
