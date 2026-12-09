import type { PolicyTemplate } from "Modules/Marketing/Resources/Templates/TemplateModel";
import * as policyPageConstants from "Modules/Marketing/Resources/Templates/PolicyTemplates/PolicyTemplatePageConstants/CompanyPoliciesConstants";

export function policyTemplateSlug(s: string): string {
  return s
    .toLowerCase()
    .replace(/[()]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function resolveListLabelToPolicySlug(
  listLabel: string,
  allTemplates: PolicyTemplate[],
): string | null {
  if (allTemplates.length === 0) return null;
  const direct = policyTemplateSlug(listLabel);
  for (const t of allTemplates) {
    if (policyTemplateSlug(t.title) === direct) return direct;
  }
  const norm = (v: string) => v.toLowerCase().replace(/\s*template$/i, "").trim();
  const nLabel = norm(listLabel);
  for (const t of allTemplates) {
    if (norm(t.title) === nLabel) return policyTemplateSlug(t.title);
  }
  for (const t of allTemplates) {
    if (t.title.toLowerCase() === listLabel.toLowerCase()) {
      return policyTemplateSlug(t.title);
    }
  }
  return null;
}

function isPolicyTemplateExport(v: unknown): v is PolicyTemplate {
  return (
    !!v &&
    typeof v === "object" &&
    typeof (v as PolicyTemplate).title === "string" &&
    Array.isArray((v as PolicyTemplate).sections)
  );
}

/** All policy detail pages from CompanyPoliciesConstants (canonical slug source). */
export function loadAllPolicyTemplatesSync(): PolicyTemplate[] {
  const typed = policyPageConstants as Record<string, unknown>;
  const out: PolicyTemplate[] = [];
  for (const key of Object.keys(typed)) {
    const v = typed[key];
    if (isPolicyTemplateExport(v)) out.push(v);
  }
  return out;
}

export async function loadAllPolicyTemplates(): Promise<PolicyTemplate[]> {
  return loadAllPolicyTemplatesSync();
}

/** Slugs and titles for static route generation — must match PolicyTemplateHome links. */
export function buildPolicySlugRegistry(): {
  slugs: string[];
  titleBySlug: Map<string, string>;
} {
  const seen = new Set<string>();
  const slugs: string[] = [];
  const titleBySlug = new Map<string, string>();
  for (const t of loadAllPolicyTemplatesSync()) {
    const slug = policyTemplateSlug(t.title);
    if (seen.has(slug)) continue;
    seen.add(slug);
    slugs.push(slug);
    titleBySlug.set(slug, t.title);
  }
  return { slugs, titleBySlug };
}
