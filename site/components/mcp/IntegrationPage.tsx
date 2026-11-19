"use client";
import { useCallback, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Cable,
  Check,
  CheckCircle2,
  Code2,
  FileSearch,
  FolderOutput,
  Search,
  Terminal,
} from "lucide-react";
import { McpConnectModal } from "./McpConnectModal";
import { quoteShellArgument } from "@/lib/catalog";
import { AgentSimulator } from "./AgentSimulator";
import type { Skill, Resource, Domain } from "@/lib/registry";
import { CopyButton } from "@/components/ui/CopyButton";
const tools = [
  {
    icon: Search,
    name: "recommend_workflow",
    description: "Validate the agent’s understanding of the task and return applicable stages and checks.",
  },
  {
    icon: FileSearch,
    name: "read_skill_file",
    description: "Read a supporting text file referenced by a skill.",
  },
  {
    icon: Search,
    name: "search_skills",
    description: "Find instructions by query, domain, or capability.",
  },
  {
    icon: FileSearch,
    name: "get_skill",
    description: "Read SKILL.md and its source and license information.",
  },
  {
    icon: Code2,
    name: "list_domains",
    description: "Browse domains and their featured skill IDs.",
  },
  {
    icon: FolderOutput,
    name: "export_skill",
    description: "Prepare a file list and command for your chosen agent.",
  },
  {
    icon: Search,
    name: "list_resources",
    description: "Search developer resources by query or category.",
  },
];
const clients = [
  { id: "claude", label: "Claude Desktop", file: "claude_desktop_config.json" },
  { id: "cursor", label: "Cursor", file: ".cursor/mcp.json" },
  {
    id: "antigravity",
    label: "Antigravity",
    file: "Workspace .agents/mcp_config.json",
  },
];
export function IntegrationPage({
  skillCount,
  resourceCount,
  skills,
  domains,
  resources,
}: {
  skillCount: number;
  resourceCount: number;
  skills: Skill[];
  domains: Domain[];
  resources: Resource[];
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const closeDialog = useCallback(() => setDialogOpen(false), []);
  const [client, setClient] = useState("claude");
  const [checkout, setCheckout] = useState("/absolute/path/to/SkillKit");
  const current = clients.find((entry) => entry.id === client)!;
  const serverPath = `${checkout.replace(/\/$/, "")}/bin/mcp-server.js`;
  const config = JSON.stringify(
    {
      mcpServers: { "skillkit": { command: "node", args: [serverPath] } },
    },
    null,
    2,
  );
  return (
    <div className="page-wrap integration-page">
      <div className="page-heading">
        <div className="heading-kicker">
          <Cable size={16} /> MCP integration
        </div>
        <h1>Your agent’s library card.</h1>
        <p>
          Give your agent access to {skillCount} skills and {resourceCount}{" "}
          resources through the Model Context Protocol. The server reads
          directly from your local checkout.
        </p>
      </div>
      <div className="integration-quick">
        <button className="button primary" onClick={() => setDialogOpen(true)}>
          Quick configuration <ArrowRight size={16} />
        </button>
        <span>Choose your client and copy its settings.</span>
      </div>
      <McpConnectModal
        open={dialogOpen}
        onClose={closeDialog}
        serverPath={serverPath}
        skillCount={skillCount}
        resourceCount={resourceCount}
        domainCount={domains.length}
      />
      <div className="integration-layout">
        <section className="setup-guide">
          <h2>Connect in three steps.</h2>
          <ol className="setup-steps">
            <li>
              <span className="step-number">1</span>
              <div>
                <h3>Get the repository</h3>
                <p>
                  Clone the library and install its dependencies. You’ll need a
                  current Node.js LTS release.
                </p>
                <div className="code-box">
                  <pre>
                    git clone https://github.com/abrar225/SkillKit.git{"\n"}cd
                    SkillKit{"\n"}npm ci
                  </pre>
                  <CopyButton
                    value={
                      "git clone https://github.com/abrar225/SkillKit.git\ncd SkillKit\nnpm ci"
                    }
                    compact
                    label="Copy setup commands"
                  />
                </div>
              </div>
            </li>
            <li>
              <span className="step-number">2</span>
              <div>
                <h3>Choose a client and set your path</h3>
                <p>
                  Enter the absolute path to your SkillKit checkout. Copy the
                  generated configuration into your client’s MCP settings.
                </p>
                <label className="checkout-label" htmlFor="checkout-path">
                  Repository folder
                </label>
                <input
                  id="checkout-path"
                  value={checkout}
                  onChange={(event) => setCheckout(event.target.value)}
                  spellCheck={false}
                />
                {!checkout.startsWith("/") &&
                  !/^[A-Za-z]:[\\/]/.test(checkout) && (
                    <p className="path-warning">
                      Use an absolute path to your local checkout.
                    </p>
                  )}
              </div>
            </li>
            <li>
              <span className="step-number">3</span>
              <div>
                <h3>Restart and try it</h3>
                <p>
                  Run node bin/vibe-skills.js mcp-check in the checkout. Reload your MCP servers, then ask your agent:
                </p>
                <blockquote>
                  “Design my portfolio website with three case studies and a contact page.”
                </blockquote>
              </div>
            </li>
          </ol>
          <div className="setup-note">
            <CheckCircle2 size={18} />
            <p>
              For everyday requests, add the output of node bin/vibe-skills.js agent-rule to your project instructions. SkillKit runs locally and gives your agent a workflow to follow.
            </p>
          </div>
        </section>
        <section className="config-panel" aria-label="Client configuration">
          <div className="config-header">
            <Terminal size={16} />
            <span>Connect your client</span>
            <span className="stdio-badge">stdio</span>
          </div>
          <div className="client-tabs">
            {clients.map((entry) => (
              <button
                key={entry.id}
                aria-pressed={client === entry.id}
                className={client === entry.id ? "active" : ""}
                onClick={() => setClient(entry.id)}
              >
                {entry.label}
              </button>
            ))}
          </div>
          <div className="config-filename">{current.file}</div>
          <pre className="config-code">
            <code>{config}</code>
          </pre>
          {client === "antigravity" && (
            <div className="direct-command">
              <span>Direct command</span>
              <code>node {quoteShellArgument(serverPath)}</code>
              <CopyButton
                value={`node ${quoteShellArgument(serverPath)}`}
                label="Copy direct command"
              />
            </div>
          )}
          <div className="config-copy">
            <CopyButton value={config} label="Copy configuration" />
            <span>
              <Check size={13} /> Local checkout
            </span>
          </div>
          <p className="package-note">
            Uses your local clone. The npm package is not currently publicly
            available, so these presets avoid an unavailable npx command.
          </p>
          <p className="config-help">
            {client === "claude"
              ? "In Claude Desktop, open Settings → Developer → Edit Config."
              : client === "cursor"
                ? "Create .cursor/mcp.json in your project, then enable the server in Cursor’s MCP settings."
                : "Add a stdio server with command “node” and the server path above as its argument. Merge the SkillKit entry into your existing MCP configuration."}
          </p>
          <a
            className="text-link"
            href="https://github.com/abrar225/SkillKit/blob/main/bin/mcp-server.js"
            target="_blank"
            rel="noreferrer"
          >
            Read the server source <ArrowUpRight size={14} />
          </a>
        </section>
      </div>
      <section className="simulator-section">
        <div className="section-heading">
          <div>
            <h2>Try a tool call.</h2>
            <p>Explore sample requests against this catalog.</p>
            <p className="simulator-note">
              This browser preview uses the catalog and read-only API. It does
              not connect your agent or run an MCP server in the browser.
            </p>
          </div>
        </div>
        <AgentSimulator
          skills={skills}
          domains={domains}
          resources={resources}
        />
      </section>
      <section className="mcp-tools">
        <div className="section-heading">
          <div>
            <h2>Five tools. One catalog.</h2>
            <p>Available to your agent once the server is connected.</p>
          </div>
          <a className="text-link" href="/api/skills">
            Explore the JSON API <ArrowRight size={16} />
          </a>
        </div>
        <div className="tool-list">
          {tools.map((tool) => (
            <article className="tool-item" key={tool.name}>
              <tool.icon size={20} />
              <div>
                <h3>{tool.name}</h3>
                <p>{tool.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
