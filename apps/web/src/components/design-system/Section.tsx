import type { ReactNode } from "react";

export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4 border-t border-line py-8">
      <h2 className="text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}
