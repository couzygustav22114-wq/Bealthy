import { notFound } from "next/navigation";

/**
 * Unknown paths under a locale render [lang]/not-found.tsx inside the site layout.
 * Blocking (not prerendered): there is nothing to stream, and it lets the response carry a real 404.
 */
export const instant = false;

export default function CatchAll() {
  notFound();
}
