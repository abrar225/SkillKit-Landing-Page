import { siteName } from "@/lib/brand";
import { Suspense } from "react";
import { CatalogBrowser } from "@/components/explorer/CatalogBrowser";
import {
  domains,
  generatedAt,
  resourceCategories,
  resources,
  skills,
} from "@/lib/registry";
export const metadata = {
  title: `Skills | ${siteName}`,
  description:
    "Browse agent instructions by domain, capability, and catalog date.",
};
export default function SkillsPage() {
  return (
    <Suspense
      fallback={<div className="page-wrap page-heading">Loading skills…</div>}
    >
      <CatalogBrowser
        mode="skills"
        skills={skills}
        resources={resources}
        domains={domains}
        categories={resourceCategories}
        generatedAt={generatedAt}
      />
    </Suspense>
  );
}
