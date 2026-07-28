import { createContext, useCallback, useContext, useMemo, useState } from "react";

export interface AnalyticsEvent {
  id: number;
  type: string;
  label?: string;
  at: number; // ms since session start
}

interface AnalyticsApi {
  track: (type: string, label?: string) => void;
  events: AnalyticsEvent[];
}

const AnalyticsContext = createContext<AnalyticsApi>({
  track: () => {},
  events: [],
});

export const useAnalytics = () => useContext(AnalyticsContext);

const MAX_EVENTS = 40;

/**
 * Lightweight, in-memory analytics for the demo. In production this would fan
 * out to a real sink; here it feeds the visible session panel so the
 * instrumentation is observable.
 */
export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const startRef = useState(() => performance.now())[0];
  const idRef = useState(() => ({ n: 0 }))[0];

  const track = useCallback(
    (type: string, label?: string) => {
      const ev: AnalyticsEvent = {
        id: ++idRef.n,
        type,
        label,
        at: Math.round(performance.now() - startRef),
      };
      // eslint-disable-next-line no-console
      console.debug("[analytics]", type, label ?? "");
      setEvents((prev) => [ev, ...prev].slice(0, MAX_EVENTS));
    },
    [idRef, startRef],
  );

  const api = useMemo<AnalyticsApi>(() => ({ track, events }), [track, events]);
  return (
    <AnalyticsContext.Provider value={api}>
      {children}
    </AnalyticsContext.Provider>
  );
}
