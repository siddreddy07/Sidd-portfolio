import type { IconType } from "react-icons/lib";
import { SiJavascript, SiPostman, SiShadcnui } from "react-icons/si";
import { getIcon } from "../../data/iconMap";
import { stack } from "../../data/stack";
import { toolColors, toolIcons } from "../../data/toolIcons";
import Row from "./activity/Row";

const EXTRA: Record<string, IconType> = { JavaScript: SiJavascript, "shadcn/ui": SiShadcnui, Postman: SiPostman };
const EXTRA_COLORS: Record<string, string> = { JavaScript: "#C9A800", Postman: "#FF6C37" };

// A tool with its logo. Only real brand logos are shown; ideas such as RAG or JWT stay as words.
function Chip({ name }: { name: string }) {
  const key = toolIcons[name];
  const Icon = EXTRA[name] ?? (key && !key.startsWith("Fi") ? getIcon(key) : null);
  const color = toolColors[name] ?? EXTRA_COLORS[name];
  return (
    <li className="group/chip inline-flex min-h-6 items-center gap-1 rounded-full bg-bg-studio px-2 text-[0.6875rem] lg:min-h-8 lg:gap-1.5 lg:px-3 lg:text-[0.8125rem] text-text-primary">
      {/* Nudged towards the text colour so pale brand colours still show on the light theme. */}
      {Icon && <Icon aria-hidden className="size-3 shrink-0 lg:size-3.5 transition-transform duration-150 ease-out motion-safe:group-hover/chip:scale-125" style={{ color: color ? `color-mix(in srgb, ${color} 82%, var(--text))` : undefined }} />}
      {name}
    </li>
  );
}

export default function Stack() {
  return (
    <Row id="stack" label="Stack" title="What I work with" intro={<p>What I reach for when I build something, from the screen to the database.</p>}>
      <div className="grid gap-1.5 md:grid-cols-2 lg:gap-2">
        {stack.map((g, i) => (
          // The last of an odd number of groups takes the whole row.
          <div key={g.group} className={`rounded-xl bg-surface-studio p-2.5 max-md:flex max-md:gap-2 lg:rounded-2xl lg:p-5 ${i === stack.length - 1 && stack.length % 2 ? "md:col-span-2" : ""}`}>
            <h3 className="text-xs font-medium text-text-secondary max-md:w-[4.5rem] max-md:shrink-0 max-md:pt-1 lg:text-sm">{g.group}</h3>
            <ul className="flex min-w-0 flex-wrap gap-1 md:mt-2 lg:mt-3 lg:gap-1.5">
              {g.items.map((item) => (
                <Chip key={item} name={item} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Row>
  );
}
