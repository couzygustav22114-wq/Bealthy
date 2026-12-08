/** Dashboard sub-routes: /[lang]/dashboard/[section]. Overview lives at /[lang]/dashboard. */
export const dashboardSections = ["profile", "tests", "saved", "appointments", "goals", "training", "mood", "notifications", "settings", "privacy"] as const;
export type DashboardSection = (typeof dashboardSections)[number];
export const isDashboardSection = (s: string): s is DashboardSection => (dashboardSections as readonly string[]).includes(s);
