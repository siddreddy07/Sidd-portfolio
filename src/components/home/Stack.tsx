import { Fragment } from "react";
import { getIcon } from "../../data/iconMap";
import { stack } from "../../data/stack";
import { toolColors, toolIcons } from "../../data/toolIcons";
import Section from "../ui/Section";
import { Mark, Sentence, Word, words } from "../ui/Sentence";
import { TextAnimate } from "../ui/TextAnimate";

// The stack written as sentences, in the same voice as the intro: logos sit inside the text like letters. Each sentence
// breaks where it turns to the list, so the openings read down the left as an index and the tools sit beside them (under
// them on a phone). The key words carry an underline in the album colour of the song on the Spotify card (--graph).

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
    <>
      <Word className="whitespace-nowrap">
        <span className="tool text-text-primary transition-opacity duration-300">
          {Icon && (
            <Icon
              aria-hidden
              className="mr-[0.22em] inline-block size-[0.74em] align-[-0.05em]"
              // Nudged towards the text colour so pale brand colours still show on the light theme.
              style={{ color: toolColors[name] ? `color-mix(in srgb, ${toolColors[name]} 82%, var(--text))` : "var(--text)" }}
            />
          )}
          {name}
        </span>
        <span className="text-text-secondary">{trail}</span>
      </Word>{" "}
    </>
  );
}

function Group({ group, items }: { group: string; items: string[] }) {
  const lead = LEADS[group] ?? { before: "For", key: group, after: "I use" };

  return (
    <Sentence className="grid gap-y-1.5 py-6 first:pt-0 last:pb-0 md:grid-cols-[13.5rem_minmax(0,1fr)] md:items-baseline md:gap-x-8 md:py-7">
      <span className="text-[1.25rem] text-text-secondary md:text-[1.5rem]">
        {words(lead.before)}
        <Mark>{lead.key}</Mark> {words(lead.after)}
      </span>
      <span className="text-[1.5rem] leading-[1.6] sm:text-[1.75rem]">
        {items.map((item, i) => (
          <Fragment key={item}>
            {i === items.length - 1 && i > 0 && words("and")}
            <Tool name={item} trail={i === items.length - 1 ? "." : i === items.length - 2 ? "" : ","} />
          </Fragment>
        ))}
      </span>
    </Sentence>
  );
}

export default function Stack() {
  return (
    <Section
      id="stack"
      label="Stack"
      reveal={false}
      title={
        <TextAnimate as="span" by="word" animation="blurInUp" duration={0.4}>
          What I work with
        </TextAnimate>
      }
    >
      {/* Pointing at one tool quietens the others. */}
      <div className="divide-y divide-border-studio font-display leading-[1.45] text-text-secondary [&:has(.tool:hover)_.tool:not(:hover)]:opacity-35">
        {stack.map((g) => (
          <Group key={g.group} group={g.group} items={g.items} />
        ))}
      </div>
    </Section>
  );
}
