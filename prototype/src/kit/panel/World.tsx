import { Monitor, Moon, Sun } from "lucide-react";
import { type FC, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/cn";
import { EVENTS } from "@/spec";
import { Button } from "@/ui/button";
import { useClock, useNow } from "../clock";
import { runEvent } from "../events";
import { t } from "../i18n";
import { type Theme, useTheme } from "../theme";
import { useWorld } from "../world";
import { Note, Section } from "./ui";

const H = 3_600_000;
const D = 24 * H;
const STEPS = [H, D, 7 * D, 30 * D, 182 * D];
const THEMES: { id: Theme; icon: typeof Sun }[] = [
  { id: "light", icon: Sun },
  { id: "dark", icon: Moon },
  { id: "system", icon: Monitor },
];

export const World: FC = () => {
  const offset = useClock((s) => s.offset);
  const time = useNow();
  const advance = useClock((s) => s.advance);
  const resetClock = useClock((s) => s.reset);
  const online = useWorld((s) => s.online);
  const setOnline = useWorld((s) => s.setOnline);
  const reset = useWorld((s) => s.reset);
  const theme = useTheme((s) => s.theme);
  const setTheme = useTheme((s) => s.setTheme);
  const [result, setResult] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState(false);
  const resetBox = useRef<HTMLDivElement>(null);
  // The question replaces its button and back: the focus goes along, to the last
  // button there, so a held Enter never lands on «Yes».
  const ask = (on: boolean) => {
    flushSync(() => setConfirming(on));
    resetBox.current
      ?.querySelector<HTMLButtonElement>("button:last-of-type")
      ?.focus();
  };
  const events = Object.entries(EVENTS).filter(([, e]) => e.panel);

  return (
    <div className="space-y-5">
      <Section title={t.timeTitle} hint={t.timeHint}>
        <p className="text-sm">
          {t.nowIs}{" "}
          <span className="font-medium">
            {new Date(time).toLocaleString(t.locale, {
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </p>
        <div className="flex flex-wrap gap-1.5">
          {STEPS.map((ms, i) => (
            <Button
              key={ms}
              size="xs"
              variant="outline"
              className="pointer-coarse:h-9"
              onClick={() => advance(ms)}
            >
              {t.steps[i]}
            </Button>
          ))}
          {offset > 0 && (
            <Button
              size="xs"
              variant="ghost"
              className="pointer-coarse:h-9"
              onClick={resetClock}
            >
              {t.backToPresent}
            </Button>
          )}
        </div>
      </Section>

      <Section title={t.networkTitle}>
        <label className="flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-sm">
          <span>{online ? t.online : t.offline}</span>
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={online}
            onChange={(e) => setOnline(e.target.checked)}
          />
        </label>
      </Section>

      {events.length > 0 && (
        <Section title={t.eventsTitle} hint={t.eventsHint}>
          <ul className="space-y-2">
            {events.map(([id, e]) => {
              return (
                <li key={id} className="rounded-lg border p-3 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-medium">{e.title}</span>
                    <Button
                      size="xs"
                      className="pointer-coarse:h-9"
                      onClick={() =>
                        setResult((r) => ({
                          ...r,
                          [id]: runEvent(id) ?? t.done,
                        }))
                      }
                    >
                      {t.happened}
                    </Button>
                  </div>
                  <Note>{result[id]}</Note>
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      <Section title={t.themeTitle}>
        <div className="grid grid-cols-3 gap-1 rounded-lg border p-1">
          {THEMES.map(({ id, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={theme === id}
              onClick={() => setTheme(id)}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
                theme === id
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-3.5" /> {t.themes[id]}
            </button>
          ))}
        </div>
      </Section>

      <Section title={t.resetTitle} hint={t.resetHint}>
        <div ref={resetBox} className="flex gap-2">
          {confirming ? (
            <>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  reset();
                  resetClock();
                  ask(false);
                }}
              >
                {t.resetConfirm}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => ask(false)}>
                {t.cancel}
              </Button>
            </>
          ) : (
            <Button size="sm" variant="outline" onClick={() => ask(true)}>
              {t.resetWorld}
            </Button>
          )}
        </div>
      </Section>
    </div>
  );
};
