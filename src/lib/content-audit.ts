/**
 * Bilingual completeness audit: walks the content modules and reports every
 * { en, mn } text whose Mongolian or English side is empty, and every
 * { en: [], mn: [] } list whose lengths differ.
 */
import { sections } from "@/content/topics";
import { articles, research } from "@/content/articles";
import { tests } from "@/content/tests";
import { demoSpecialists } from "@/content/specialists";

export type AuditIssue = { source: string; path: string; problem: "missing-mn" | "missing-en" | "list-mismatch" };

function walk(node: unknown, path: string, source: string, out: AuditIssue[], counter: { n: number }) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    node.forEach((x, i) => walk(x, `${path}[${i}]`, source, out, counter));
    return;
  }
  const o = node as Record<string, unknown>;
  const keys = Object.keys(o);
  if (keys.length === 2 && "en" in o && "mn" in o) {
    counter.n++;
    if (Array.isArray(o.en) && Array.isArray(o.mn)) {
      if (o.en.length !== o.mn.length) out.push({ source, path, problem: "list-mismatch" });
      return;
    }
    if (typeof o.en === "string" && typeof o.mn === "string") {
      if (!o.mn.trim()) out.push({ source, path, problem: "missing-mn" });
      if (!o.en.trim()) out.push({ source, path, problem: "missing-en" });
      return;
    }
  }
  for (const k of keys) walk(o[k], path ? `${path}.${k}` : k, source, out, counter);
}

export function auditContent() {
  const issues: AuditIssue[] = [];
  const counter = { n: 0 };
  const groups: [string, unknown][] = [
    ["topics", sections],
    ["articles", articles],
    ["research", research],
    ["tests", tests],
    ["specialists", demoSpecialists],
  ];
  const bySource = groups.map(([name, data]) => {
    const before = counter.n;
    const start = issues.length;
    walk(data, "", name, issues, counter);
    return { source: name, checked: counter.n - before, issues: issues.length - start };
  });
  return { checked: counter.n, issues, bySource };
}
