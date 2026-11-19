import { siteName } from "@/lib/brand";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SkillDetailPage } from "@/components/explorer/SkillDetailPage";
import { getSkillDetail, skills } from "@/lib/registry";
import { skillTitle } from "@/lib/catalog";

type Params = { domain: string; slug: string };
type Props = { params: Promise<Params> };
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return skills.map((skill) => ({
    domain: skill.domain,
    slug: skill.id.slice(skill.domain.length + 1),
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { domain, slug } = await params;
  const skill = skills.find((entry) => entry.id === `${domain}/${slug}`);
  if (!skill) return { title: `Skill not found | ${siteName}` };
  return {
    title: `${skillTitle(skill.displayName)} | ${siteName}`,
    description: skill.description,
  };
}

export default async function Page({ params }: Props) {
  const { domain, slug } = await params;
  const detail = getSkillDetail(`${domain}/${slug}`);
  if (!detail) notFound();
  return <SkillDetailPage detail={detail} />;
}
