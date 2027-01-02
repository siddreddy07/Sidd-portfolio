import { SiGithub } from "react-icons/si";
import { SITE } from "../../config/site";
import { useActivity } from "../../lib/github";
import ContributionGrid from "./activity/ContributionGrid";
import Row, { PILL_PRIMARY } from "./activity/Row";

// The last year on GitHub: the familiar grid of squares, which fills in once when it first scrolls into view and then
// stays.
export default function GitHubActivity() {
  const activity = useActivity();
  const data = activity.status === "ready" ? activity.data : undefined;

  return (
    <Row
      id="activity"
      label="GitHub activity"
      title={data ? <span className="tabular-nums">{data.total.toLocaleString("en-US")} contributions in the last year</span> : "A year on GitHub"}
      intro={
        <>
          <p>This is my year on GitHub, one square a day. Point at any of them.</p>
          <a href={SITE.github} target="_blank" rel="noreferrer" className={`lg:mt-5 ${PILL_PRIMARY}`}>
            <SiGithub aria-hidden /> See it on GitHub
          </a>
        </>
      }
    >
      <div className="rounded-2xl bg-surface-studio p-3 lg:p-6">
        {data ? (
          <ContributionGrid data={data} />
        ) : (
          <div role="status" className="grid h-40 place-items-center lg:h-56 text-center text-sm text-text-secondary">
            {activity.status === "loading" ? "Loading the year…" : "Couldn't load contributions right now. See them on GitHub."}
          </div>
        )}
      </div>
    </Row>
  );
}
