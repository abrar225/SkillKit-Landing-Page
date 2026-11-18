"use client";
import { useCallback, useState } from "react";
import Link from "next/link";
import { ActionLink } from "./motion/ActionLink";
import { Grid } from "@astryxdesign/core/Grid";
import { useRouter } from "next/navigation";
import { ArrowUpRight, ArrowRight, Cable } from "lucide-react";
import type { Domain, Resource, Skill } from "@/lib/registry";
import { domainNames, skillHref } from "@/lib/catalog";
import { KineticHero } from "./hero/KineticHero";
import { ScrollReveal } from "./ScrollReveal";
import { SkillCard } from "./explorer/SkillCard";
import { ResourceCard } from "./explorer/ResourceCard";
import { GraphSection } from "./neural-graph/GraphSection";
type Props = {
  skills: Skill[];
  domains: Domain[];
  resources: Resource[];
  stats: {
    skills: number;
    resources: number;
    domains: number;
    featured: number;
  };
  generatedAt: string;
};
export function Landing({
  skills,
  domains,
  resources,
  stats,
  generatedAt,
}: Props) {
  const router = useRouter();
  const [mapQuery, setMapQuery] = useState("");
  const open = useCallback(
    (skill: Skill) => {
      router.push(skillHref(skill));
    },
    [router],
  );
  const highlights = [
    "orchestrator/gravitas",
    "ui-ux/taste-skill",
    "frontend/vercel-react-best-practices",
    "media/hyperframes",
    "architecture/graphify",
    "engineering-ops/tdd",
  ].flatMap((id) => skills.find((skill) => skill.id === id) ?? []);
  const resourceHighlights = ["motion", "gsap", "astryx", "threejs"].flatMap(
    (id) => resources.find((resource) => resource.id === id) ?? [],
  );
  const pickedResources =
    resourceHighlights.length >= 3
      ? resourceHighlights.slice(0, 3)
      : resources
          .filter((resource) => /motion|gsap|astryx/i.test(resource.name))
          .slice(0, 3);
  return (
    <div className="page-wrap home-page">
      <KineticHero
        skills={stats.skills}
        resources={stats.resources}
        generatedAt={generatedAt}
      />
      <div className="studio-ticker" aria-hidden="true">
        <div>
          {[0, 1].map((copy) => (
            <span key={copy}>
              Plan <i /> Design <i /> Build <i /> Debug <i /> Make something
              good <i />
            </span>
          ))}
        </div>
      </div>
      <ScrollReveal className="home-featured studio-section">
        <div className="section-heading" id="featured">
          <div>
            <span className="section-overline">Selected from the library</span>
            <h2>
              Less searching.
              <br />
              More starting.
            </h2>
          </div>
          <div className="section-aside">
            <p>
              Instructions with a point of view.
              <br />A few places to begin.
            </p>
            <Link className="section-link" href="/skills?collection=featured">
              Explore {stats.featured} featured skills{" "}
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
        <Grid columns={{ minWidth: 300, max: 3 }} gap={5}>
          {highlights.map((skill) => (
            <SkillCard key={skill.id} skill={skill} />
          ))}
        </Grid>
      </ScrollReveal>
      <section className="studio-domains studio-section">
        <div className="section-heading">
          <div>
            <span className="section-overline">Find your discipline</span>
            <h2>What’s on your mind?</h2>
          </div>
          <span className="studio-section-count">
            {domains.length} domains. A lot of possibilities.
          </span>
        </div>
        <div className="domain-index">
          {domains.map((domain) => (
            <Link
              key={domain.id}
              href={`/skills?category=${domain.id}`}
              data-cursor="Explore"
            >
              <span>{domainNames[domain.id]}</span>
              <span className="domain-index-count">{domain.skillCount}</span>
              <ArrowUpRight size={20} />
            </Link>
          ))}
        </div>
      </section>
      <ScrollReveal className="studio-resources studio-section">
        <div className="section-heading">
          <div>
            <span className="section-overline">
              For the rest of your toolkit
            </span>
            <h2>Keep good company.</h2>
          </div>
          <div className="section-aside">
            <p>
              Tools, libraries, and references
              <br />
              from the people making them.
            </p>
            <Link className="section-link" href="/resources">
              All {stats.resources} resources <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
        <Grid columns={{ minWidth: 300, max: 3 }} gap={5}>
          {pickedResources.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} />
          ))}
        </Grid>
      </ScrollReveal>
      <GraphSection
        skills={skills}
        domains={domains}
        query={mapQuery}
        onQueryChange={setMapQuery}
        onSelectSkill={open}
        onDomainFocus={(domain) =>
          router.push(`/skills${domain === "all" ? "" : `?category=${domain}`}`)
        }
      />
      <section className="studio-connect">
        <Cable size={30} />
        <span>Take the collection with you.</span>
        <h2>
          Your agent.
          <br />A better starting point.
        </h2>
        <ActionLink href="/mcp">Connect with MCP</ActionLink>
        <p>
          Search skills, read instructions, and prepare exports
          <br />
          without leaving your agent’s conversation.
        </p>
      </section>
    </div>
  );
}
