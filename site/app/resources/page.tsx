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
  title: `Resources | ${siteName}`,
  description:
    "Explore developer tools, libraries, references, and collections by category and pricing.",
};
export default function ResourcesPage() {
  return (
    <Suspense
      fallback={
        <div className="page-wrap page-heading">Loading resources…</div>
      }
    >
      <CatalogBrowser
        mode="resources"
        skills={skills}
        resources={resources}
        domains={domains}
        categories={resourceCategories}
        generatedAt={generatedAt}
      />
    </Suspense>
  );
}
