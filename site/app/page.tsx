import { Landing } from "@/components/Landing";
import { domains, generatedAt, resources, skills, stats } from "@/lib/registry";
export const dynamic = "force-static";
export default function Page() {
  return (
    <Landing
      skills={skills}
      domains={domains}
      resources={resources}
      stats={stats}
      generatedAt={generatedAt}
    />
  );
}
