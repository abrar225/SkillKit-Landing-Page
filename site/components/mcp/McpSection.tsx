'use client';

import { motion } from 'framer-motion';
import { ArrowUpRight, Cable, CircleDot, Plug, ShieldCheck, Terminal } from 'lucide-react';
import { AgentSimulator } from './AgentSimulator';
import type { Domain, Resource, Skill } from '@/lib/registry';

type McpSectionProps = {
  skills: Skill[];
  domains: Domain[];
  resources: Resource[];
  onConnect: () => void;
  serverPath: string;
};

const facts = [
  { icon: Cable, label: 'Transport', value: 'stdio' },
  { icon: Terminal, label: 'Tools', value: '5' },
  { icon: ShieldCheck, label: 'Source', value: 'registry/*.json' },
  { icon: CircleDot, label: 'Runtime', value: 'Node 18+' },
];

export function McpSection({ skills, domains, resources, onConnect, serverPath }: McpSectionProps) {
  return (
    <section id="mcp" className="relative scroll-mt-24 border-t border-white/[0.06] py-20 sm:py-24">
      <div className="pointer-events-none absolute inset-0 bg-radial-fade opacity-40" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-3 text-[10px] uppercase tracking-[0.28em] text-bone-faint">03 — Agent bridge</div>
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Stop pasting instructions into chat.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-bone-muted">
              The MCP server exposes the same registry the site reads. Your agent can search the catalog, pull the
              exact <code className="rounded bg-white/[0.06] px-1 py-0.5 font-mono text-[11px] text-white">SKILL.md</code>,
              inspect provenance, and plan an install without leaving the conversation.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-3">
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3"
                >
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-bone-faint">
                    <fact.icon className="h-3 w-3" /> {fact.label}
                  </div>
                  <div className="mt-1.5 font-mono text-xs text-white">{fact.value}</div>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-xl border border-white/[0.08] bg-obsidian-950/60 p-4">
              <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-bone-faint">
                Server path
              </div>
              <code className="block overflow-x-auto whitespace-nowrap font-mono text-[11px] text-bone">
                {serverPath}
              </code>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onConnect}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-bone"
              >
                <Plug className="h-4 w-4" /> Connect via MCP
              </button>
              <a
                href="https://github.com/abrar225/SkillKit/blob/main/bin/mcp-server.js"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-5 py-3 text-sm font-medium text-white transition hover:border-white/30 hover:bg-white/[0.06]"
              >
                Read the server <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6 }}
          >
            <AgentSimulator skills={skills} domains={domains} resources={resources} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
