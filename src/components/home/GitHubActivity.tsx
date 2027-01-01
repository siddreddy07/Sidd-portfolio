import { SITE } from "../../config/site";
import { useActivity } from "../../lib/github";
import Section from "../ui/Section";
import ContributionGrid from "./activity/ContributionGrid";

// The last year on GitHub: the familiar grid of squares, which fills in once when it first scrolls into view and then
// stays, in the colour of the song on the Spotify card.
export default function GitHubActivity() {
  const activity = useActivity();
  const data = activity.status === "ready" ? activity.data : undefined;

  const title = data ? (
    <>
      <span className="tabular-nums">{data.total.toLocaleString("en-US")}</span> contributions{" "}
      <span className="block text-text-secondary sm:inline">in the last year</span>
    </>
  ) : (
    "A year on GitHub"
  );

  return (
    <Section id="activity" label="GitHub activity" title={title} reveal={false} compact>
      {data ? (
        <ContributionGrid data={data} />
      ) : (
        <div className="grid h-72 place-items-center text-center text-sm text-text-secondary">
          {activity.status === "loading" ? (
            "Loading the year…"
          ) : (
            <a href={SITE.github} target="_blank" rel="noreferrer" className="underline underline-offset-4">
              Couldn't load contributions right now. See them on GitHub.
            </a>
          )}
        </div>
      )}
    </Section>
  );
}
