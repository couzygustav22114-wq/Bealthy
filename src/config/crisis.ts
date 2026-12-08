/**
 * Crisis contacts shown across the site.
 * Only public, verified national lines are listed. Re-verify before launch.
 * - 103: Mongolia emergency medical (ambulance) — gov.uk / smartraveller travel advice.
 * - 108: Child Helpline Mongolia — https://childhelplineinternational.org/mongolia-child-helpline-108/
 * Verified on 2026-12-08.
 */
export const crisisLines = [
  { key: "emergency", number: "103" },
  { key: "childLine", number: "108" },
] as const;

export const helplineDirectory = "https://findahelpline.com/countries/mn";

/** Phrases that trigger crisis guidance in the AI assistant and community posts. Lower-case. */
export const crisisPatterns: RegExp[] = [
  /suicid/, /kill (my|him|her)self/, /end (my|it all)/, /want to die/, /self[- ]?harm/, /hurt myself/, /cut myself/, /no reason to live/,
  /амиа хорло/, /амиа егүүт/, /үхмээр/, /үхэхийг хүс/, /өөрийгөө гэмтэ/, /өөртөө хор/, /амьдрах хүсэлгүй/, /амьдрах утгагүй/,
];

export function isCrisisText(text: string) {
  const t = text.toLowerCase();
  return crisisPatterns.some((p) => p.test(t));
}
