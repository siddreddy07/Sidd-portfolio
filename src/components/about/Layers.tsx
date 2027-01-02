import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Link } from "react-router";
import { LuBot, LuDatabase, LuMonitorSmartphone, LuPlus, LuRocket, LuServer } from "react-icons/lu";
import { projects } from "../../data";
import { getIcon } from "../../data/iconMap";
import { stack } from "../../data/stack";
import { toolColors, toolIcons } from "../../data/toolIcons";
import { PROJECT_ICONS } from "../../lib/projectIcons";
import Heading from "./Heading";

// From what you tap at the top to what is stored at the bottom, then how it gets out.
const LAYERS = [
  { group: "Frontend", name: "The screen", Icon: LuMonitorSmartphone },
  { group: "Backend", name: "The server", Icon: LuServer },
  { group: "AI & LLM", name: "The AI inside", Icon: LuBot },
  { group: "Databases", name: "The database", Icon: LuDatabase },
  { group: "Cloud & Tools", name: "Shipping it", Icon: LuRocket },
];

const plain = (tool: string) => tool.toLowerCase().replace(/\.js$| orm$/, "");
const itemsOf = (group: string) => stack.find((g) => g.group === group)?.items ?? [];

// The projects whose own tool list names something from this layer.
function usedIn(items: string[]) {
  const names = new Set(items.map(plain));
  return projects.filter((p) => p.tags.some((t) => names.has(plain(t))));
}

export default function Layers() {
  const [open, setOpen] = useState(0);
  const id = useId();
  return (
    <section aria-labelledby="layers-title">
      <Heading id="layers-title">Screen to database</Heading>
      <ol className="space-y-1.5">
        {LAYERS.map(({ group, name, Icon }, i) => {
          const on = open === i;
          const items = itemsOf(group);
          const built = usedIn(items);
          return (
            <motion.li
              key={group}
              className="overflow-hidden rounded-2xl bg-surface-studio"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
            >
              <h3>
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={`${id}-${i}`}
                  onClick={() => setOpen(on ? -1 : i)}
                  className="group flex w-full cursor-pointer items-center gap-3 px-3 py-3 text-left sm:px-5"
                >
                  <span className={`grid size-9 shrink-0 place-items-center rounded-full transition-[background-color,color,rotate] duration-200 group-hover:-rotate-6 ${on ? "bg-text-primary text-bg-studio" : "bg-text-primary/[0.06] text-text-primary"}`}>
                    <Icon size={17} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1 text-base font-medium text-text-primary sm:text-lg">{name}</span>
                  <span aria-hidden className="hidden -space-x-1.5 sm:flex">
                    {items.slice(0, 6).map((t) => {
                      const Logo = getIcon(toolIcons[t] ?? "");
                      return Logo ? (
                        <span key={t} className="grid size-7 place-items-center rounded-full bg-bg-studio ring-2 ring-surface-studio">
                          <Logo size={13} style={{ color: toolColors[t] }} />
                        </span>
                      ) : null;
                    })}
                  </span>
                  <motion.span aria-hidden className="shrink-0 text-text-secondary" animate={{ rotate: on ? 45 : 0 }}>
                    <LuPlus size={18} />
                  </motion.span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div id={`${id}-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
                    <div className="px-3 pb-4 sm:pl-[4.25rem] sm:pr-5">
                      <ul className="flex flex-wrap gap-1.5">
                        {items.map((t, n) => {
                          const Logo = getIcon(toolIcons[t] ?? "");
                          return (
                            <motion.li
                              key={t}
                              className="inline-flex items-center gap-1.5 rounded-full bg-bg-studio px-2.5 py-1.5 text-xs text-text-primary sm:text-[13px]"
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: n * 0.025 }}
                              whileHover={{ y: -2 }}
                            >
                              {Logo && <Logo size={13} aria-hidden style={{ color: toolColors[t] }} />}
                              {t}
                            </motion.li>
                          );
                        })}
                      </ul>
                      {built.length > 0 && (
                        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-secondary sm:text-[13px]">
                          Used in
                          {built.map((p) => (
                            <Link key={p.slug} to={`/projects/${p.slug}`} className="inline-flex min-h-7 items-center gap-1.5 font-medium text-text-primary underline decoration-transparent underline-offset-4 hover:decoration-current">
                              {PROJECT_ICONS[p.slug] && <img src={`/project-icons/${PROJECT_ICONS[p.slug]}`} alt="" width={14} height={14} className="size-3.5 rounded-[3px] object-contain" />}
                              {p.name}
                            </Link>
                          ))}
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.li>
          );
        })}
      </ol>
    </section>
  );
}
