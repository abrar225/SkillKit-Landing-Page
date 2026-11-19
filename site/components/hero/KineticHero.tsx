"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ActionLink } from "../motion/ActionLink";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUpRight, Search } from "lucide-react";
import { HeroField } from "../motion/HeroField";
import { siteName } from "@/lib/brand";
import { formatDate } from "@/lib/catalog";

gsap.registerPlugin(ScrollTrigger);
export function KineticHero({
  skills,
  resources,
  generatedAt,
}: {
  skills: number;
  resources: number;
  generatedAt: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [query, setQuery] = useState("");
  const router = useRouter();
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const media = gsap.matchMedia(node);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".hero-title-line > span", {
        yPercent: 100, opacity: 0, duration: 0.75, stagger: 0.075, ease: "power3.out",
      });
      gsap.from(".hero-art-surface", { opacity: 0.3, scale: 0.94, duration: 1.1, ease: "power2.out" });
      gsap.to(".hero-art-surface", {
        opacity: 0.28,
        ease: "none",
        scrollTrigger: { trigger: node, start: "center top", end: "bottom top", scrub: 0.7 },
      });
    });
    return () => media.revert();
  }, []);
  return (
    <section ref={ref} className="studio-hero">
      <div className="page-wrap">
        <div className="hero-coordinate">
          <span>{siteName} / open catalog</span>
          <span>
            Edition <time dateTime={generatedAt}>{formatDate(generatedAt)}</time>
          </span>
        </div>
        <div className="hero-composition">
          <div className="hero-copy">
            <span className="hero-small-label">
              <i /> Agent skills & developer tools
            </span>
            <h1 aria-label="Give your agent a playbook.">
              <span className="hero-title-line">
                <span>Give your</span>
              </span>
              <span className="hero-title-line">
                <span>agent a</span>
              </span>
              <span className="hero-title-line hero-title-outline">
                <span>playbook.</span>
              </span>
            </h1>
            <p>
              Find instructions for your next task, browse developer tools,
              or bring the whole catalog into your agent with MCP.
            </p>
            <div className="hero-action-row">
              <ActionLink href="/skills">{`Explore ${skills} skills`}</ActionLink>
              <Link href="/resources" className="hero-secondary">
                {resources} resources <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
          <HeroField />
        </div>
        <div className="hero-bottom-row">
          <form
            className="studio-search"
            onSubmit={(event) => {
              event.preventDefault();
              router.push(
                `/skills${query ? `?q=${encodeURIComponent(query)}` : ""}`,
              );
            }}
          >
            <Search size={18} />
            <input
              aria-label="Search the skill library"
              placeholder="Find a skill. Start with a task."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <button aria-label="Search skills">
              <ArrowUpRight size={18} />
            </button>
          </form>
          <a className="scroll-cue" href="#browse">
            Browse the collection <ArrowDown size={15} />
          </a>
        </div>
      </div>
    </section>
  );
}
