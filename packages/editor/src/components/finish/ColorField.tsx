import { t } from "@kvadratura/i18n";
import { CompactTextField, cx } from "@kvadratura/ui";

const palette = [
  "#f4f2ee",
  "#e8e2d6",
  "#d9cfbf",
  "#b9ad9b",
  "#8c857b",
  "#4a4440",
  "#c98b6b",
  "#ad4f2d",
  "#a8b5a0",
  "#5f7362",
  "#9fb3c0",
  "#3e5466",
];

type ColorFieldProps = {
  value: string;
  recent: string[];
  onChange: (color: string) => void;
};

const HEX = /^#[0-9a-f]{6}$/i;

const withHash = (text: string) => (text.startsWith("#") ? text : `#${text}`);

function Swatches({
  label,
  colors,
  value,
  onChange,
}: ColorFieldProps & { label: string; colors: string[] }) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex flex-wrap gap-1.5"
    >
      {colors.map((color) => (
        <button
          key={color}
          type="button"
          role="radio"
          aria-checked={color.toLowerCase() === value.toLowerCase()}
          aria-label={color}
          title={color}
          onClick={() => onChange(color)}
          style={{ backgroundColor: color }}
          className={cx(
            "size-6 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)] transition-transform duration-150 hover:scale-110",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            color.toLowerCase() === value.toLowerCase() &&
              "ring-2 ring-accent ring-offset-2 ring-offset-canvas",
          )}
        />
      ))}
    </div>
  );
}

export function ColorField({ value, recent, onChange }: ColorFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Swatches
        label={t("finish.palette")}
        colors={palette}
        value={value}
        recent={recent}
        onChange={onChange}
      />
      {recent.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-ink-muted">{t("finish.recent")}</span>
          <Swatches
            label={t("finish.recent")}
            colors={recent}
            value={value}
            recent={recent}
            onChange={onChange}
          />
        </div>
      )}
      <CompactTextField
        label={t("finish.colorCode")}
        value={value}
        validate={(text) => HEX.test(withHash(text))}
        error={t("finish.colorError")}
        onCommit={(text) => onChange(withHash(text).toLowerCase())}
      />
    </div>
  );
}
