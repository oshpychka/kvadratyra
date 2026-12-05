import { t } from "@kvadratura/i18n";

const steps = [1, 2, 3] as const;

export function HowItWorks() {
  return (
    <section
      aria-labelledby="steps-title"
      className="border-y border-line bg-surface"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-8 lg:py-20">
        <h2 id="steps-title" className="text-3xl font-semibold tracking-tight">
          {t("steps.title")}
        </h2>
        <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((step) => (
            <li key={step} className="flex flex-col gap-3">
              <span
                aria-hidden="true"
                className="flex size-9 items-center justify-center rounded-full bg-accent-soft text-base font-semibold text-accent-ink"
              >
                {step}
              </span>
              <h3 className="text-xl font-semibold">
                {t(`steps.${step}.title`)}
              </h3>
              <p className="text-base text-ink-muted">
                {t(`steps.${step}.text`)}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
