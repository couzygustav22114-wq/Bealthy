export const adminModules = [
  "users",
  "specialists",
  "verification",
  "articles",
  "research",
  "categories",
  "assessments",
  "appointments",
  "moderation",
  "translations",
  "newsletter",
  "analytics",
  "settings",
] as const;
export type AdminModule = (typeof adminModules)[number];
export const isAdminModule = (s: string): s is AdminModule => (adminModules as readonly string[]).includes(s);
