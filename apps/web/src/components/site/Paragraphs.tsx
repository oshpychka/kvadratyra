export function Paragraphs({ items }: { items: readonly string[] }) {
  return (
    <div className="flex flex-col gap-4 text-lg text-ink-muted">
      {items.map((item) => (
        <p key={item}>{item}</p>
      ))}
    </div>
  );
}
