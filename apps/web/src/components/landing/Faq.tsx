import { t } from "@kvadratura/i18n";
import { ChevronDown } from "lucide-react";

const questions = ["free", "storage", "phone", "engineer"] as const;

export function Faq() {
  return (
    <section
      aria-labelledby="faq-title"
      className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:py-20"
    >
      <h2 id="faq-title" className="text-3xl font-semibold tracking-tight">
        {t("faq.title")}
      </h2>
      <div className="divide-y divide-line border-y border-line">
        {questions.map((key) => (
          <details key={key} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-medium focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
              {t(`faq.${key}.q`)}
              <ChevronDown
                aria-hidden="true"
                className="size-5 shrink-0 text-ink-muted transition-transform duration-(--duration-fast) group-open:rotate-180"
              />
            </summary>
            <p className="pb-5 text-base text-ink-muted">{t(`faq.${key}.a`)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
