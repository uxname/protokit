import { FlaskConical, X } from "lucide-react";
import {
  type FC,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/cn";
import { people } from "@/spec";
import { Button } from "@/ui/button";
import { t } from "../i18n";
import { accountOf, useSession } from "../session";
import { useWorld } from "../world";
import { Inbox } from "./Inbox";
import { People } from "./People";
import { Avatar } from "./ui";
import { World } from "./World";

const TABS = ["people", "inbox", "world"] as const;
type Tab = (typeof TABS)[number];

/**
 * Where the tester put the panel: the folded tab sticks to the left or right edge at a
 * share of the height, the open panel stands at its top-left corner (null — bottom left).
 * Kept per browser, so a reload does not bring it back over the product.
 */
interface Place {
  side: "left" | "right";
  y: number;
  panel: { x: number; y: number } | null;
}
const PLACE_KEY = "protokit-panel-place";
const loadPlace = (): Place => {
  const fallback: Place = { side: "left", y: 0.5, panel: null };
  try {
    return {
      ...fallback,
      ...JSON.parse(localStorage.getItem(PLACE_KEY) ?? "{}"),
    };
  } catch {
    return fallback;
  }
};
/** How far an arrow key moves the panel, and the folded tab as a share of the height. */
const STEP = 24;
const TAB_STEP = 0.05;
const clamp = (v: number, max: number) => Math.min(Math.max(v, 0), max);

/**
 * Drags by a handle with a mouse or a finger: `move` gets the pointer's shift since the
 * press, `end` whether it moved at all. A shift under 4 px is a press, not a drag.
 */
const drag = (
  e: ReactPointerEvent<HTMLElement>,
  move: (dx: number, dy: number) => void,
  end: (moved: boolean) => void,
) => {
  if (e.button !== 0) return;
  const handle = e.currentTarget;
  const [x0, y0] = [e.clientX, e.clientY];
  let moved = false;
  handle.setPointerCapture(e.pointerId);
  const onMove = (ev: PointerEvent) => {
    const [dx, dy] = [ev.clientX - x0, ev.clientY - y0];
    if (!moved && Math.hypot(dx, dy) < 4) return;
    moved = true;
    move(dx, dy);
  };
  const onUp = () => {
    handle.removeEventListener("pointermove", onMove);
    handle.removeEventListener("pointerup", onUp);
    handle.removeEventListener("pointercancel", onUp);
    end(moved);
  };
  handle.addEventListener("pointermove", onMove);
  handle.addEventListener("pointerup", onUp);
  handle.addEventListener("pointercancel", onUp);
};

/**
 * The prototype's own controls, outside the product: whose eyes this tab takes, the mail
 * the outside world delivered and the world itself (time, network, events, theme).
 * Folded into a narrow tab on the left edge by default.
 * The same in every project: a project configures it through src/spec only.
 */
export const ProtoPanel: FC = () => {
  const [open, setOpen] = useState(false);
  const db = useWorld((s) => s.db);
  // A product without sign-in lists nobody: no «People», every tab is the device's owner.
  const tabs = TABS.filter((id) => id !== "people" || people(db).length > 0);
  const [chosen, setTab] = useState<Tab>(tabs[0]);
  const tab = tabs.includes(chosen) ? chosen : tabs[0];
  const unread = useWorld((s) => s.inbox.filter((m) => !m.read).length);
  const me = accountOf(useSession((s) => s.token));
  const name = people(db).find((p) => p.id === me)?.name ?? t.stranger;

  const [place, setPlace] = useState(loadPlace);
  // While dragged, the folded tab follows the pointer freely; on release it sticks to an edge.
  const [free, setFree] = useState<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const keep = (next: Place) => {
    setPlace(next);
    localStorage.setItem(PLACE_KEY, JSON.stringify(next));
  };
  // A smaller window must not hide the panel: positions are clamped on every render.
  const [, redraw] = useState(0);
  useEffect(() => {
    const follow = () => redraw((n) => n + 1);
    window.addEventListener("resize", follow);
    return () => window.removeEventListener("resize", follow);
  }, []);

  /** The focus goes along: into the opened panel, back to the tab of the folded one. */
  const toggle = (on: boolean) => {
    flushSync(() => setOpen(on));
    box.current
      ?.querySelector<HTMLElement>(on ? "[role=dialog]" : "button")
      ?.focus();
  };

  // The keyboard's way to do what dragging does.
  const moveTab = (e: ReactKeyboardEvent) => {
    const next: Partial<Place> | undefined = {
      ArrowUp: { y: clamp(place.y - TAB_STEP, 1) },
      ArrowDown: { y: clamp(place.y + TAB_STEP, 1) },
      ArrowLeft: { side: "left" as const },
      ArrowRight: { side: "right" as const },
    }[e.key];
    if (!next) return;
    e.preventDefault();
    keep({ ...place, ...next });
  };
  const panelKeys = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape") return toggle(false);
    // Arrows move the panel while it has the focus itself, not a control in it.
    const shift = {
      ArrowUp: [0, -STEP],
      ArrowDown: [0, STEP],
      ArrowLeft: [-STEP, 0],
      ArrowRight: [STEP, 0],
    }[e.key];
    if (!shift || e.target !== e.currentTarget) return;
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    keep({
      ...place,
      panel: {
        x: clamp(r.left + shift[0], window.innerWidth - r.width),
        y: clamp(r.top + shift[1], window.innerHeight - r.height),
      },
    });
  };

  const dragTab = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const tab = e.currentTarget;
    const r = tab.getBoundingClientRect();
    dragged.current = false;
    drag(
      e,
      (dx, dy) => setFree({ x: r.left + dx, y: r.top + dy }),
      (moved) => {
        dragged.current = moved;
        if (!moved) return;
        const at = tab.getBoundingClientRect();
        setFree(null);
        keep({
          ...place,
          side:
            at.left + at.width / 2 < window.innerWidth / 2 ? "left" : "right",
          y: clamp((at.top + at.height / 2) / window.innerHeight, 1),
        });
      },
    );
  };
  const dragPanel = (e: ReactPointerEvent<HTMLElement>) => {
    // The header's buttons stay buttons.
    if ((e.target as Element).closest("button") || !box.current) return;
    const r = box.current.getBoundingClientRect();
    let to = { x: r.left, y: r.top };
    drag(
      e,
      (dx, dy) => {
        to = { x: r.left + dx, y: r.top + dy };
        setPlace((p) => ({ ...p, panel: to }));
      },
      (moved) => moved && keep({ ...place, panel: to }),
    );
  };

  const size = box.current?.getBoundingClientRect();
  const panelAt = place.panel && {
    left: clamp(place.panel.x, window.innerWidth - (size?.width ?? 0)),
    top: clamp(place.panel.y, window.innerHeight - (size?.height ?? 0)),
  };
  const tabAt = free
    ? { left: free.x, top: free.y }
    : {
        [place.side]: 0,
        top: `clamp(2.5rem, ${place.y * 100}%, calc(100% - 2.5rem))`,
        transform: "translateY(-50%)",
      };

  return (
    <div
      data-proto-panel
      ref={box}
      className={cn(
        "fixed z-[80] font-sans",
        open && !panelAt && "bottom-4 left-4",
      )}
      style={open ? (panelAt ?? undefined) : tabAt}
    >
      {open ? (
        <div
          role="dialog"
          aria-label={t.panel}
          tabIndex={-1}
          aria-keyshortcuts="Escape ArrowUp ArrowDown ArrowLeft ArrowRight"
          onKeyDown={panelKeys}
          className="flex max-h-[min(640px,calc(100dvh-2rem))] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-2xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          {/* The header is the handle: the panel goes wherever it is out of the way. */}
          <header
            onPointerDown={dragPanel}
            className="flex cursor-grab touch-none items-center justify-between gap-2 border-b py-2 pr-2 pl-4 select-none active:cursor-grabbing"
          >
            <span className="flex items-center gap-2 text-sm font-semibold">
              <FlaskConical className="size-4 text-primary" /> {t.panelTitle}
            </span>
            <span className="flex items-center gap-1">
              <Button
                size="icon-sm"
                variant="ghost"
                aria-label={t.fold}
                onClick={() => toggle(false)}
              >
                <X />
              </Button>
            </span>
          </header>
          <nav
            className={cn(
              "grid gap-1 border-b p-1.5",
              tabs.length === 3 ? "grid-cols-3" : "grid-cols-2",
            )}
            aria-label={t.sections}
          >
            {tabs.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                onClick={() => setTab(id)}
                className={cn(
                  "relative rounded-md px-1 py-1.5 text-xs font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
                  tab === id
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t.tabs[id]}
                {id === "inbox" && unread > 0 && (
                  <span className="absolute -top-0.5 right-0.5 min-w-4 rounded-full bg-primary px-1 text-[10px] leading-4 text-primary-foreground">
                    {unread}
                  </span>
                )}
              </button>
            ))}
          </nav>
          <div className="flex-1 overflow-y-auto p-4">
            {tab === "people" && <People />}
            {tab === "inbox" && <Inbox />}
            {tab === "world" && <World />}
          </div>
        </div>
      ) : (
        // Folded: a narrow tab on an edge, mid-height by default, clear of headers, composers
        // and tab bars; dragged, it moves along the height and to the other edge.
        <button
          type="button"
          data-testid="proto-panel-open"
          onPointerDown={dragTab}
          onClick={() => {
            // The release of a drag is not a press.
            if (dragged.current) dragged.current = false;
            else toggle(true);
          }}
          onKeyDown={moveTab}
          aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
          title={t.openPanel(name)}
          className={cn(
            "flex cursor-grab touch-none flex-col items-center gap-1 border bg-popover py-2 pr-1.5 pl-1 shadow-lg transition-colors outline-none select-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring active:cursor-grabbing",
            free
              ? "rounded-xl"
              : place.side === "left"
                ? "rounded-r-xl border-l-0"
                : "rounded-l-xl border-r-0",
          )}
        >
          <Avatar name={me ? name : "?"} muted={!me} />
          <span className="sr-only">{t.openPanel(name)}</span>
          {unread > 0 && (
            <span className="rounded-full bg-primary px-1.5 text-[10px] leading-4 text-primary-foreground">
              {unread}
              <span className="sr-only"> {t.newMail}</span>
            </span>
          )}
        </button>
      )}
    </div>
  );
};
