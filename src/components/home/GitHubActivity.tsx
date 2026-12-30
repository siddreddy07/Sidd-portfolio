import { SITE } from "../../config/site";
import { useActivity } from "../../lib/github";
import Section from "../ui/Section";
import ContributionGrid from "./activity/ContributionGrid";

// The last year on GitHub: the familiar grid of squares, which assembles once when it first scrolls into view and then
// stays, in the colour of the song on the Spotify card.
export default function GitHubActivity() {
  const activity = useActivity();

  return (
    <Section id="activity" index="03" label="GitHub activity" reveal={false} compact>
      {activity.status === "ready" && activity.data ? (
        <ContributionGrid data={activity.data} />
      ) : (
        <div className="grid h-80 place-items-center text-center text-sm text-text-secondary">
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
