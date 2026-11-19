"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Terminal, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CopyButton } from "@/components/ui/CopyButton";
import { quoteShellArgument } from "@/lib/catalog";
import { cn } from "@/lib/utils";

type McpConnectModalProps = {
  open: boolean;
  onClose: () => void;
  serverPath: string;
  skillCount: number;
  domainCount: number;
  resourceCount: number;
};

type TargetId = "claude" | "cursor" | "antigravity";

type Preset = {
  id: TargetId;
  label: string;
  file: string;
  note: string;
  config: string;
  steps: string[];
};

export function buildPresets(serverPath: string): Preset[] {
  const local = JSON.stringify(
    {
      mcpServers: {
        "skills-hub": {
          command: "node",
          args: [serverPath],
        },
      },
    },
    null,
    2,
  );

  const antigravity = JSON.stringify(
    {
      mcpServers: {
        "skillkit": {
          command: "node",
          args: [serverPath],
          env: {},
        },
      },
    },
    null,
    2,
  );

  return [
    {
      id: "claude",
      label: "Claude Desktop",
      file: "claude_desktop_config.json",
      note: "Uses the local checkout so the server always reads the registry on disk.",
      config: local,
      steps: [
        "Open Claude Desktop settings and choose Developer.",
        "Edit claude_desktop_config.json.",
        "Paste the block, restart Claude, then describe a task using the SkillKit project rule.",
      ],
    },
    {
      id: "cursor",
      label: "Cursor",
      file: ".cursor/mcp.json",
      note: "Runs the MCP server from your local checkout.",
      config: local,
      steps: [
        "Create .cursor/mcp.json at the project root.",
        "Paste the block and save.",
        "Open Cursor settings, enable the SkillKit server, and start a new agent chat.",
      ],
    },
    {
      id: "antigravity",
      label: "Antigravity",
      file: "MCP server settings",
      note: "Paste the direct command or the JSON block into the MCP server settings.",
      config: antigravity,
      steps: [
        "Open the Antigravity MCP server settings.",
        "Add a stdio server named skillkit.",
        `Set the command to node and the argument to ${serverPath}.`,
      ],
    },
  ];
}

const tools = [
  ["recommend_workflow", "Stages, skills, and checks from the agent’s structured intent"],
  ["read_skill_file", "Referenced supporting text files"],
  ["search_skills", "Filter by query, domain, or capability"],
  ["get_skill", "Full SKILL.md plus SOURCE.json provenance"],
  ["list_domains", "Domain summaries and flagship skill ids"],
  ["export_skill", "Exact files and destination for an install"],
  ["list_resources", "Curated developer resources"],
];

export function McpConnectModal({
  open,
  onClose,
  serverPath,
  skillCount,
  domainCount,
  resourceCount,
}: McpConnectModalProps) {
  const [active, setActive] = useState<TargetId>("claude");
  const [copiedCommand, setCopiedCommand] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const presets = useMemo(() => buildPresets(serverPath), [serverPath]);
  const preset = presets.find((entry) => entry.id === active) ?? presets[0];

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 80);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Tab" && panelRef.current) {
        const items = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            "button, a[href], input, select",
          ),
        ).filter((item) => !item.hasAttribute("disabled"));
        if (event.shiftKey && document.activeElement === items[0]) {
          event.preventDefault();
          items.at(-1)?.focus();
        } else if (!event.shiftKey && document.activeElement === items.at(-1)) {
          event.preventDefault();
          items[0]?.focus();
        }
      }
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.clearTimeout(focusTimer);
      previousFocus?.focus();
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function copyCommand() {
    const command = `node ${quoteShellArgument(serverPath)}`;
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      const area = document.createElement("textarea");
      area.value = command;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    setCopiedCommand(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopiedCommand(false), 1800);
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[85] flex items-center justify-center bg-black/75 px-4 py-8 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mcp-modal-title"
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.99 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="relative flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/12 bg-obsidian-900/95 shadow-[0_50px_160px_-30px_rgba(0,0,0,0.95)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-5 py-5 sm:px-7">
              <div>
                <div className="mb-2 text-[10px] uppercase tracking-[0.24em] text-bone-faint">
                  MCP bridge
                </div>
                <h2
                  id="mcp-modal-title"
                  className="text-xl font-semibold tracking-tight text-white"
                >
                  Connect the catalog to your agent
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-bone-muted">
                  One stdio server. {skillCount} skills, {domainCount} domains,{" "}
                  {resourceCount} resources.
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close MCP connection dialog"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-bone-muted transition hover:border-white/25 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
              <div className="mb-5 inline-flex rounded-lg border border-white/10 bg-white/[0.02] p-1">
                {presets.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setActive(entry.id)}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-xs font-medium transition",
                      active === entry.id
                        ? "bg-white text-black"
                        : "text-bone-muted hover:text-white",
                    )}
                  >
                    {entry.label}
                  </button>
                ))}
              </div>

              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-faint">
                  {preset.file}
                </span>
                <CopyButton value={preset.config} label="Copy config" compact />
              </div>

              <pre className="overflow-x-auto rounded-xl border border-white/[0.08] bg-obsidian-950 p-4 font-mono text-[11.5px] leading-relaxed text-bone">
                <code>{preset.config}</code>
              </pre>

              <p className="mt-3 text-xs leading-relaxed text-bone-muted">
                {preset.note}
              </p>

              <ol className="mt-4 space-y-2">
                {preset.steps.map((step, index) => (
                  <li
                    key={step}
                    className="flex gap-3 text-xs leading-relaxed text-bone-muted"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/10 font-mono text-[9px] text-bone-faint">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>

              {active === "antigravity" && (
                <div className="mt-5 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
                  <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-bone-faint">
                    Direct command
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap rounded-lg border border-white/10 bg-obsidian-950 px-3 py-2 font-mono text-[11px] text-white">
                      node {quoteShellArgument(serverPath)}
                    </code>
                    <button
                      type="button"
                      onClick={copyCommand}
                      aria-label="Copy direct MCP command"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-bone-muted transition hover:border-white/25 hover:text-white"
                    >
                      {copiedCommand ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-6 rounded-xl border border-white/[0.08] bg-white/[0.015] p-4">
                <div className="mb-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-bone-faint">
                  <Terminal className="h-3.5 w-3.5" /> Exposed tools
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {tools.map(([name, detail]) => (
                    <div key={name} className="flex flex-col gap-0.5">
                      <span className="font-mono text-[11px] text-white">
                        {name}
                      </span>
                      <span className="text-[11px] leading-relaxed text-bone-muted">
                        {detail}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-white/10 px-4 py-3">
                <span className="font-mono text-[10px] text-bone-faint">
                  CLI equivalent
                </span>
                <code className="font-mono text-[11px] text-bone">
                  node {quoteShellArgument(serverPath)}
                </code>
                <CopyButton
                  value={`node ${quoteShellArgument(serverPath)}`}
                  compact
                  label="Copy CLI command"
                  className="ml-auto"
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
