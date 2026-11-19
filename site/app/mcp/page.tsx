import { siteName } from "@/lib/brand";
import { IntegrationPage } from "@/components/mcp/IntegrationPage";
import { stats, skills, domains, resources } from "@/lib/registry";
export const metadata = {
  title: `MCP Integration | ${siteName}`,
  description:
    `Connect a local ${siteName} MCP server to your coding agent.`,
};
export default function Page() {
  return (
    <IntegrationPage
      skillCount={stats.skills}
      resourceCount={stats.resources}
      skills={skills}
      domains={domains}
      resources={resources}
    />
  );
}
