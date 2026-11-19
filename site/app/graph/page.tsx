import { siteName } from "@/lib/brand";
import { GraphPage } from "@/components/GraphPage";
import { domains, skills } from "@/lib/registry";
export const metadata = { title: `Skill Map | ${siteName}` };
export default function Page() {
  return <GraphPage skills={skills} domains={domains} />;
}
