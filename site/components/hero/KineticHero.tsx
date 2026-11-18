"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ActionLink } from "../motion/ActionLink";
import { useRouter } from "next/navigation";
import { animate, stagger } from "animejs";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUpRight, Search } from "lucide-react";
import { HeroField } from "../motion/HeroField";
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
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const intro = animate(node.querySelectorAll(".hero-title-line > span"), {
      y: ["105%", 0],
      opacity: [0, 1],
      delay: stagger(110),
      duration: 1300,
      ease: "outExpo",
    });
    const context = gsap.context(() => {
      gsap.to(".hero-sculpture", {
        y: 90,
        rotate: 12,
        scale: 1.1,
        ease: "none",
        scrollTrigger: {
          trigger: node,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      });
      gsap.to(".hero-ghost-word", {
        xPercent: -12,
        ease: "none",
        scrollTrigger: {
          trigger: node,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      });
    }, node);
    return () => {
      intro.revert();
      context.revert();
    };
  }, []);
  return (
    <section ref={ref} className="studio-hero">
      <div className="hero-coordinate">
        <span>SkillKit / an open collection</span>
        <span>
          Edition <time dateTime={generatedAt}>{formatDate(generatedAt)}</time>
        </span>
      </div>
      <div className="hero-composition">
        <div className="hero-copy">
          <span className="hero-small-label">
            <i /> For people who build with agents
          </span>
          <h1 aria-label="The library behind the build.">
            <span className="hero-title-line">
              <span>The library</span>
            </span>
            <span className="hero-title-line">
              <span>behind</span>
            </span>
            <span className="hero-title-line hero-title-outline">
              <span>the build.</span>
            </span>
          </h1>
          <p>
            Good instructions change the work.
            <br />
            Find the skills and tools for what you’re making next.
          </p>
          <div className="hero-action-row">
            <ActionLink href="/skills">{`Explore ${skills} skills`}</ActionLink>
            <Link href="/resources" className="hero-secondary">
              {resources} resources <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
        <div className="hero-sculpture">
          <HeroField />
          <span className="sculpture-coordinate">↗ An idea, in motion.</span>
          <span className="sculpture-instruction">
            Move to scatter. Leave to restore.
          </span>
        </div>
      </div>
      <div className="hero-ghost-word" aria-hidden="true">
        SKILLS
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
        <a className="scroll-cue" href="#featured">
          Scroll to discover <ArrowDown size={15} />
        </a>
      </div>
    </section>
  );
}
