import { Phone, ShieldAlert } from "lucide-react";
import type { Dictionary } from "@/dictionaries/en";
import { crisisLines, helplineDirectory } from "@/config/crisis";
import { Notice } from "@/components/ui/primitives";

/** Crisis guidance with verified national lines (see config/crisis.ts). Safe for server and client. */
export function CrisisBox({ t }: { t: Dictionary }) {
  return (
    <Notice tone="danger" icon={<ShieldAlert className="size-5 text-danger" aria-hidden />}>
      <p className="font-semibold text-fg">{t.crisis.title}</p>
      <p className="mt-1">{t.crisis.body}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {crisisLines.map((c) => (
          <a key={c.key} href={`tel:${c.number}`} className="inline-flex items-center gap-1.5 rounded-full bg-danger/10 px-3 py-1.5 text-sm font-semibold text-fg hover:bg-danger/20">
            <Phone className="size-3.5" aria-hidden /> {c.number} · {t.crisis[c.key]}
          </a>
        ))}
      </div>
      <p className="mt-3 text-xs">
        {t.crisis.verifyNote}{" "}
        <a href={helplineDirectory} target="_blank" rel="noopener noreferrer" className="underline">
          {t.crisis.international}
        </a>
      </p>
    </Notice>
  );
}

