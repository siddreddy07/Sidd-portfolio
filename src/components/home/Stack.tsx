import { Fragment, type CSSProperties } from "react";
import { getIcon } from "../../data/iconMap";
import { stack } from "../../data/stack";
import { toolColors, toolIcons } from "../../data/toolIcons";
import Section from "../ui/Section";
import { Mark, Sentence, Word, words } from "../ui/Sentence";
import { TextAnimate } from "../ui/TextAnimate";

// The stack written as sentences, in the same voice as the intro: logos sit inside the text like letters. The key
// words carry an underline in the album colour of the song on the Spotify card (--graph).

// The words around each group's tools. `key` is the part that gets the underline.
const LEADS: Record<string, { before: string; key: string; after: string }> = {
  Backend: { before: "On the", key: "backend", after: "I reach for" },
  "AI & LLM": { before: "For", key: "AI work", after: "I use" },
  Databases: { before: "My", key: "data", after: "lives in" },
  Frontend: { before: "On the", key: "front end", after: "it's" },
  "Cloud & Tools": { before: "And I", key: "ship", after: "with" },
};

// A tool name with its logo. Only real brand logos are shown; ideas such as RAG or JWT stay as words.
function Tool({ name, trail }: { name: string; trail: string }) {
  const key = toolIcons[name];
  const Icon = key && !key.startsWith("Fi") ? getIcon(key) : null;
  return (
    <span className="whitespace-nowrap">
      <Word className="tool text-text-primary transition-opacity duration-300">
        <span className="group/tool inline-block cursor-default transition-transform duration-300 hover:-translate-y-1">
          {Icon && (
            <Icon
              aria-hidden
              className="mr-[0.22em] inline-block size-[0.78em] align-[-0.06em] transition-transform duration-300 group-hover/tool:-rotate-12 group-hover/tool:scale-125"
              // Nudged towards the text colour so pale brand colours still show on the light theme.
              style={{ color: toolColors[name] ? `color-mix(in srgb, ${toolColors[name]} 82%, var(--text))` : "var(--text)" } as CSSProperties}
            />
          )}
          {name}
        </span>
      </Word>
      {trail}
    </span>
  );
}

function Group({ group, items }: { group: string; items: string[] }) {
  const lead = LEADS[group] ?? { before: "For", key: group, after: "I use" };

  return (
    <Sentence>
      {words(lead.before)}
      <Mark>{lead.key}</Mark>{" "}
      {words(lead.after)}
      {items.map((item, i) => (
        <Fragment key={item}>
          {i === items.length - 1 && i > 0 && words("and")}
          <Tool name={item} trail={i === items.length - 1 ? "." : i === items.length - 2 ? "" : ","} />{" "}
        </Fragment>
      ))}
    </Sentence>
  );
}

export default function Stack() {
  return (
    <Section
      id="stack"
      index="05"
      label="Stack"
      reveal={false}
      title={
        <TextAnimate as="span" by="word" animation="blurInUp" duration={0.4}>
          What I work with
        </TextAnimate>
      }
    >
      {/* Pointing at one tool quietens the others. */}
      <div className="space-y-5 font-display text-[1.45rem] leading-[1.55] text-text-secondary sm:text-[1.9rem] md:space-y-6 [&:has(.tool:hover)_.tool:not(:hover)]:!opacity-35">
        {stack.map((g) => (
          <Group key={g.group} group={g.group} items={g.items} />
        ))}
      </div>
    </Section>
  );
}
