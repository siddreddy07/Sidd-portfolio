import { useEffect, useState } from "react";

const clock = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true });

// Signs the painting: where it is, and what time it is there right now.
export default function LocalTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <p className="absolute bottom-2.5 right-2.5 rounded-full bg-bg-studio/85 px-3 py-1 text-xs text-text-primary">
      Visakhapatnam, <time dateTime={now.toISOString()}>{clock.format(now)}</time>
    </p>
  );
}
