"use client";

import { useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  Loader2,
  Play,
  Server,
  TerminalSquare,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Domain, Resource, Skill } from "@/lib/registry";
import { searchSkills } from "@/lib/search";
import { cn } from "@/lib/utils";

type AgentSimulatorProps = {
  skills: Skill[];
  domains: Domain[];
  resources: Resource[];
};

type Scene = {
  id: string;
  label: string;
  prompt: string;
  request: string;
  build: () => Promise<unknown> | unknown;
};

type Status = "idle" | "typing" | "thinking" | "done";

export function AgentSimulator({
  skills,
  domains,
  resources,
}: AgentSimulatorProps) {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [typed, setTyped] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [response, setResponse] = useState<string | null>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const runToken = useRef(0);

  const scenes = useMemo<Scene[]>(() => {
    const security = searchSkills(skills, "security");

    return [
      {
        id: "security",
        label: "Bug bounty search",
        prompt: "Agent: Search for bug bounty and security auditing skills",
        request: JSON.stringify(
          { tool: "search_skills", arguments: { query: "security", limit: 3 } },
          null,
          2,
        ),
        build: () => ({
          tool: "search_skills",
          result: {
            total: security.length,
            returned: Math.min(3, security.length),
            skills: security.slice(0, 3).map((skill) => ({
              id: skill.id,
              domain: skill.domain,
              license: skill.license,
              capabilities: skill.capabilities,
            })),
          },
        }),
      },
      {
        id: "gravitas",
        label: "Fetch instructions",
        prompt: "Agent: Fetch instructions for gravitas engineering runtime",
        request: JSON.stringify(
          { tool: "get_skill", arguments: { id: "orchestrator/gravitas" } },
          null,
          2,
        ),
        build: async () => {
          try {
            const response = await fetch(
              "/api/skill?id=orchestrator%2Fgravitas",
            );
            if (!response.ok) throw new Error("request failed");
            const detail = (await response.json()) as {
              skill: Skill;
              instructions: string;
              provenance: { license?: string; origin?: string } | null;
            };
            return {
              tool: "get_skill",
              result: {
                id: detail.skill.id,
                name: detail.skill.displayName,
                license: detail.provenance?.license ?? detail.skill.license,
                origin: detail.provenance?.origin ?? detail.skill.origin,
                files: detail.skill.files,
                instructions: `${detail.instructions.length} characters loaded`,
              },
            };
          } catch {
            return {
              tool: "get_skill",
              error:
                "Could not load instructions. Check the local API and try again.",
            };
          }
        },
      },
      {
        id: "domains",
        label: "Map the domains",
        prompt: "Agent: Map every domain before choosing an engineering stack",
        request: JSON.stringify(
          { tool: "list_domains", arguments: {} },
          null,
          2,
        ),
        build: () => ({
          tool: "list_domains",
          result: {
            count: domains.length,
            totalSkills: skills.length,
            domains: domains.map((domain) => ({
              id: domain.id,
              skillCount: domain.skillCount,
            })),
          },
        }),
      },
    ];
  }, [skills, domains]);

  const scene = scenes[active];

  const run = useCallback((index: number) => {
    runToken.current += 1;
    setActive(index);
    setTyped("");
    setResponse(null);
    setStatus("typing");
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !started.current) {
            started.current = true;
            run(0);
          }
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [run]);

  useEffect(() => {
    if (status !== "typing") return;
    if (reduced && typed !== scene.request) {
      setTyped(scene.request);
      return;
    }
    if (typed.length >= scene.request.length) {
      const timer = window.setTimeout(() => setStatus("thinking"), 260);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(
      () => setTyped(scene.request.slice(0, typed.length + 1)),
      9,
    );
    return () => window.clearTimeout(timer);
  }, [status, typed, scene.request, reduced]);

  useEffect(() => {
    if (status !== "thinking") return;
    const token = runToken.current;
    let cancelled = false;

    const timer = window.setTimeout(async () => {
      const payload = await Promise.resolve(scene.build());
      if (cancelled || token !== runToken.current) return;
      setResponse(JSON.stringify(payload, null, 2));
      setStatus("done");
    }, 520);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [status, scene]);

  return (
    <div
      ref={sectionRef}
      className="overflow-hidden rounded-2xl border border-white/10 bg-obsidian-900/60 backdrop-blur-xl"
    >
      <div className="flex flex-col gap-4 border-b border-white/[0.07] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-bone-faint">
          <Bot className="h-3.5 w-3.5" />
          Agent
          <ArrowRight className="h-3 w-3" />
          Tool preview
        </div>
        <div className="flex items-center gap-2 font-mono text-[10px] text-bone-faint">
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              status === "typing" || status === "thinking"
                ? "animate-pulse bg-white"
                : "bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]",
            )}
          />
          {status === "typing"
            ? "request preview"
            : status === "thinking"
              ? "loading preview"
              : "preview ready"}
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-[240px_1fr]">
        <div className="border-b border-white/[0.07] p-3 lg:border-b-0 lg:border-r">
          <div className="mb-2 px-2 pt-1 text-[10px] uppercase tracking-[0.18em] text-bone-faint">
            Sample calls
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar lg:flex-col">
            {scenes.map((entry, index) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => run(index)}
                className={cn(
                  "group flex shrink-0 items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left transition lg:w-full",
                  active === index
                    ? "border-white/25 bg-white/[0.06]"
                    : "border-transparent hover:border-white/10 hover:bg-white/[0.03]",
                )}
              >
                <Play
                  className={cn(
                    "mt-0.5 h-3 w-3 shrink-0",
                    active === index ? "text-white" : "text-bone-faint",
                  )}
                />
                <span className="min-w-0">
                  <span className="block text-[11px] font-medium text-white">
                    {entry.label}
                  </span>
                  <span className="mt-0.5 block text-[10px] leading-relaxed text-bone-faint">
                    {entry.prompt.replace("Agent: ", "")}
                  </span>
                </span>
              </button>
            ))}
          </div>
          <div className="mt-3 hidden rounded-lg border border-dashed border-white/10 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-bone-faint lg:block">
            {resources.length} resources and {skills.length} skills in this
            catalog snapshot.
          </div>
        </div>

        <div className="min-w-0 bg-obsidian-950/50">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2.5">
            <span className="flex items-center gap-2 font-mono text-[10px] text-bone-faint">
              <TerminalSquare className="h-3 w-3" /> stdio
            </span>
            <span className="font-mono text-[10px] text-bone-faint">
              tools/call
            </span>
          </div>

          <div className="max-h-[340px] overflow-y-auto p-4 font-mono text-[11px] leading-relaxed">
            <div className="mb-1 text-[9px] uppercase tracking-[0.2em] text-bone-faint">
              request
            </div>
            <pre className="whitespace-pre-wrap break-words text-bone">
              {typed}
              {status === "typing" && (
                <span className="ml-0.5 inline-block h-3 w-[6px] translate-y-0.5 animate-pulse bg-white/80" />
              )}
            </pre>

            {(status === "thinking" || status === "done") && (
              <div className="mt-4 border-t border-white/[0.06] pt-3">
                <div className="mb-2 flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-bone-faint">
                  <Server className="h-3 w-3" /> response
                  {status === "thinking" && (
                    <Loader2 className="h-3 w-3 animate-spin text-white" />
                  )}
                </div>
                {response ? (
                  <pre className="whitespace-pre-wrap break-words text-bone-muted">
                    {response}
                  </pre>
                ) : (
                  <div className="text-bone-faint">loading preview…</div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
