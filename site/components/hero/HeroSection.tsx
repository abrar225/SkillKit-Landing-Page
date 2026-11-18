'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Network, Plug, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Skill } from '@/lib/registry';
import { searchSkills } from '@/lib/search';

type HeroProps = {
  stats: { skills: number; resources: number; domains: number; featured: number };
  skills: Skill[];
  onExplore: () => void;
  onConnect: () => void;
};

export function HeroSection({ stats, skills, onExplore, onConnect }: HeroProps) {
  return (
    <section id="top" className="relative overflow-hidden pt-32 sm:pt-36 lg:pt-40">
      <div className="pointer-events-none absolute inset-0 radial-stage" />
      <div className="pointer-events-none absolute inset-0 grid-bg mask-fade-b opacity-60" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-white/[0.05] blur-[140px]" />

      <div className="relative mx-auto grid max-w-7xl gap-14 px-4 pb-20 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:px-8 lg:pb-28">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] text-bone-muted backdrop-blur"
          >
            <Sparkles className="h-3.5 w-3.5 text-white" />
            <span className="text-white">{stats.skills} skills</span>
            <span className="text-bone-faint">/</span>
            <span>{stats.resources} resources</span>
            <span className="text-bone-faint">/</span>
            <span>{stats.domains} domains</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="text-balance text-[clamp(2.6rem,6.4vw,5.8rem)] font-semibold leading-[0.95] tracking-[-0.045em]"
          >
            <span className="text-gradient">The Agent-First</span>
            <br />
            <span className="text-white">SkillKit</span>
            <br />
            <span className="font-serif italic tracking-[-0.02em] text-bone-muted">for Vibe Coders</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15 }}
            className="mt-7 max-w-xl text-[15px] leading-relaxed text-bone-muted sm:text-base"
          >
            <span className="text-white">{stats.skills} battle-tested skills.</span>{' '}
            <span className="text-white">{stats.resources} curated resources.</span>{' '}
            <span className="text-white">{stats.domains} specialized domains.</span> Instantly plugged into
            Claude Code, Antigravity, and Cursor through one native MCP bridge.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22 }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <button
              type="button"
              onClick={onExplore}
              className="group inline-flex items-center gap-2.5 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-bone"
            >
              <Network className="h-4 w-4" />
              Explore Neural Graph
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </button>
            <button
              type="button"
              onClick={onConnect}
              className="inline-flex items-center gap-2.5 rounded-xl border border-white/12 bg-white/[0.03] px-5 py-3 text-sm font-medium text-white backdrop-blur transition hover:border-white/30 hover:bg-white/[0.06]"
            >
              <Plug className="h-4 w-4" />
              Connect via MCP
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-[11px] uppercase tracking-[0.18em] text-bone-faint"
          >
            <span>MCP native</span>
            <span>Provenance tracked</span>
            <span>stdio only</span>
          </motion.div>
        </div>

        <TerminalPreview
          skillCount={stats.skills}
          resourceCount={stats.resources}
          security={searchSkills(skills, 'security')}
        />
      </div>
    </section>
  );
}

type Scene = { command: string; output: string[] };

const buildScenes = (
  skillCount: number,
  resourceCount: number,
  security: Skill[]
): Scene[] => [
  {
    command: 'npx @abrar225/skills search "security"',
    output: [
      `${security.length} results · security`,
      ...security.slice(0, 3).map((skill) => `  ${skill.id}`),
    ],
  },
  {
    command: 'npx @abrar225/skills mcp',
    output: [`MCP server ready: ${skillCount} skills, 14 domains, ${resourceCount} resources`, 'tools: search_skills · get_skill · list_domains · export_skill · list_resources'],
  },
  {
    command: 'npx @abrar225/skills export --target claude --ids engineering-ops/tdd',
    output: ['Exported 1 skill(s) to .claude/skills', '  tdd/  SKILL.md  SOURCE.json  tests.md  mocking.md'],
  },
];

export function TerminalPreview({
  skillCount,
  resourceCount,
  security,
}: {
  skillCount: number;
  resourceCount: number;
  security: Skill[];
}) {
  const scenes = buildScenes(skillCount, resourceCount, security);
  const [scene, setScene] = useState(0);
  const [typed, setTyped] = useState('');
  const [phase, setPhase] = useState<'typing' | 'output' | 'pause'>('typing');

  useEffect(() => {
    const current = scenes[scene];
    if (phase === 'typing') {
      if (typed.length < current.command.length) {
        const timer = setTimeout(() => setTyped(current.command.slice(0, typed.length + 1)), 26);
        return () => clearTimeout(timer);
      }
      const timer = setTimeout(() => setPhase('output'), 320);
      return () => clearTimeout(timer);
    }

    if (phase === 'output') {
      const timer = setTimeout(() => setPhase('pause'), 2400);
      return () => clearTimeout(timer);
    }

    const timer = setTimeout(() => {
      setScene((index) => (index + 1) % scenes.length);
      setTyped('');
      setPhase('typing');
    }, 700);
    return () => clearTimeout(timer);
  }, [phase, typed, scene]);

  const current = scenes[scene];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, rotateX: 4 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.7, delay: 0.2, ease: 'easeOut' }}
      className="relative"
    >
      <div className="absolute -inset-6 rounded-3xl bg-radial-soft blur-2xl" />
      <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-obsidian-900/80 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl terminal-glow">
        <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full border border-white/20 bg-white/10" />
            <span className="h-2.5 w-2.5 rounded-full border border-white/15 bg-white/[0.06]" />
            <span className="h-2.5 w-2.5 rounded-full border border-white/10 bg-white/[0.03]" />
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-bone-faint">
            zsh — vibe-skills
          </span>
          <span className="font-mono text-[10px] text-bone-faint">MCP</span>
        </div>

        <div className="min-h-[310px] p-5 font-mono text-[12px] leading-relaxed sm:text-[12.5px]">
          <div className="flex gap-2">
            <span className="select-none text-bone-faint">$</span>
            <span className="break-all text-white">
              {typed}
              <span className="ml-0.5 inline-block h-3.5 w-[7px] translate-y-0.5 animate-pulse bg-white/80" />
            </span>
          </div>

          <div className="mt-4 space-y-1.5">
            {phase !== 'typing' &&
              current.output.map((line) => (
                <motion.div
                  key={line}
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={
                    line.startsWith('  ')
                      ? 'whitespace-pre-wrap text-bone-muted'
                      : line.startsWith('MCP') || line.startsWith('Exported')
                        ? 'text-white'
                        : 'text-bone'
                  }
                >
                  {line}
                </motion.div>
              ))}
          </div>

          {phase === 'pause' && (
            <div className="mt-5 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-bone-faint">
              <span className="h-1 w-1 animate-pulse rounded-full bg-white" />
              next command
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.07] px-4 py-2.5 font-mono text-[10px] text-bone-faint">
          <span>stdio transport</span>
          <span>node 18+</span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
            live
          </span>
        </div>
      </div>

      <div className="pointer-events-none absolute -bottom-8 left-6 right-6 h-16 rounded-full bg-white/[0.06] blur-2xl" />
    </motion.div>
  );
}
