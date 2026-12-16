import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { getCalApi } from "@calcom/embed-react";
import { ArrowRight, ChevronLeft, ChevronRight, Clock, Globe, Video } from "@gravity-ui/icons";
import { localeMeta, ui, type Locale } from "../i18n";

// The Cal-style booking card. Days and times come from the site settings; the booking
// itself is confirmed on Cal.com in a pop-up (or by email when no Cal link is set).
// Cal.com shows the real free slots for the picked day, so its availability always wins.

export interface BookingProps {
  locale?: Locale;
  name: string;
  role: string;
  initials: string;
  /** Optimized photo URL; the initials show when it's missing. */
  avatar?: string;
  callTitle: string;
  callBody: string;
  meeting: string;
  timezone: string;
  gmt: string;
  workModes: string;
  availableLabel: string;
  available: boolean;
  durations: number[];
  defaultDuration: number;
  times: string[];
  workdays: string[];
  calLink: string;
  email: string;
}

const CAL_NS = "intro";

/** "jaden/intro" from "jaden/intro", "/jaden/intro" or "https://cal.com/jaden/intro?x=1". */
export function normalizeCalLink(link: string): string {
  return link
    .trim()
    .replace(/^https?:\/\/(www\.)?cal\.com\//i, "")
    .replace(/[?#].*$/, "")
    .replace(/^\/+|\/+$/g, "");
}

/** The site's colors, read at click time so the pop-up matches light or dark mode. */
function calUi() {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string) => css.getPropertyValue(name).trim();
  const theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  const vars = {
    "cal-brand": v("--color-accent"),
    "cal-brand-text": v("--color-accent-foreground"),
    "cal-bg": v("--color-surface"),
    "cal-bg-muted": v("--color-surface-secondary"),
    "cal-bg-subtle": v("--color-surface-secondary"),
    "cal-bg-emphasis": v("--color-surface-tertiary"),
    "cal-text-emphasis": v("--color-foreground"),
    "cal-text": v("--color-foreground"),
    "cal-text-subtle": v("--color-muted"),
    "cal-border": v("--color-border"),
    "cal-border-subtle": v("--color-separator"),
    "cal-border-booker": v("--color-border"),
    radius: v("--radius-md") || "8px",
  };
  const clean = Object.fromEntries(Object.entries(vars).filter(([, val]) => val));
  return { theme, cssVarsPerTheme: { light: clean, dark: clean } } as const;
}

/** "2026-12-17T02:00:00.000Z" for 09:00 on that day in `tz` (the host's time zone). */
function zonedToUtcIso(v: YMD, hhmm: string, tz: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const guess = Date.UTC(v.y, v.m - 1, v.d, h, m);
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  })
    .formatToParts(new Date(guess))
    .reduce<Record<string, string>>((acc, x) => ((acc[x.type] = x.value), acc), {});
  const asZoned = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
  return new Date(guess - (asZoned - guess)).toISOString();
}

const MONTHS_AHEAD = 2;

type YMD = { y: number; m: number; d: number }; // m is 1-12

function todayIn(tz: string): YMD {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(new Date())
    .reduce<Record<string, string>>((acc, p) => ((acc[p.type] = p.value), acc), {});
  return { y: Number(parts.year), m: Number(parts.month), d: Number(parts.day) };
}

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (v: YMD) => `${v.y}-${pad(v.m)}-${pad(v.d)}`;
const cmp = (a: YMD, b: YMD) => a.y - b.y || a.m - b.m || a.d - b.d;
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const weekday = (v: YMD) => new Date(Date.UTC(v.y, v.m - 1, v.d)).getUTCDay(); // 0 = Sun
const addMonths = (y: number, m: number, n: number) => {
  const t = (y * 12 + (m - 1) + n);
  return { y: Math.floor(t / 12), m: (t % 12) + 1 };
};

function isOpenDay(v: YMD, today: YMD, workdays: Set<number>): boolean {
  return cmp(v, today) > 0 && workdays.has(weekday(v));
}

function findFirstOpen(today: YMD, workdays: Set<number>): YMD | null {
  for (let i = 0; i <= MONTHS_AHEAD; i++) {
    const { y, m } = addMonths(today.y, today.m, i);
    for (let d = 1; d <= daysIn(y, m); d++) if (isOpenDay({ y, m, d }, today, workdays)) return { y, m, d };
  }
  return null;
}

const VI_WEEKDAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"]; // by getUTCDay(), 0 = Sunday

export default function BookingWidget(props: BookingProps) {
  const locale = props.locale ?? "en";
  const t = ui[locale].booking;
  const intl = localeMeta[locale].intl;
  const today = useMemo(() => todayIn(props.timezone), [props.timezone]);
  const workdays = useMemo(() => new Set(props.workdays.map(Number)), [props.workdays]);
  const isOpen = (v: YMD) => isOpenDay(v, today, workdays);
  const firstOpen = useMemo(() => findFirstOpen(today, workdays), [today, workdays]);

  const [view, setView] = useState(() => (firstOpen ? { y: firstOpen.y, m: firstOpen.m } : { y: today.y, m: today.m }));
  const [day, setDay] = useState<YMD | null>(firstOpen);
  const [time, setTime] = useState<string | null>(props.times[0] ?? null);
  const [duration, setDuration] = useState(props.defaultDuration);

  const monthIndex = (view.y - today.y) * 12 + (view.m - today.m);
  const lead = (weekday({ y: view.y, m: view.m, d: 1 }) + 6) % 7; // Monday first
  const total = daysIn(view.y, view.m);
  const cells: (YMD | null)[] = [...Array(lead).fill(null)];
  for (let d = 1; d <= total; d++) cells.push({ y: view.y, m: view.m, d });
  const openDays = cells.filter((c) => c && isOpen(c)).length;

  const monthName =
    locale === "vi"
      ? `Tháng ${view.m}`
      : new Date(Date.UTC(view.y, view.m - 1, 1)).toLocaleString(intl, { month: "long", timeZone: "UTC" });
  const dayLabel = !day
    ? ""
    : locale === "vi"
      ? VI_WEEKDAYS[weekday(day)]
      : new Date(Date.UTC(day.y, day.m - 1, day.d)).toLocaleString(intl, { weekday: "short", timeZone: "UTC" });

  const calLink = props.calLink ? normalizeCalLink(props.calLink) : "";
  // Load Cal's embed script once the widget is on screen, so the pop-up opens fast on click.
  useEffect(() => {
    if (!calLink) return;
    void getCalApi({ namespace: CAL_NS }).then((cal) => cal("preload", { calLink }));
  }, [calLink]);

  // `slot` takes the visitor straight to Cal's name-and-email form for that time.
  const calConfig = day
    ? {
        date: iso(day),
        month: `${day.y}-${pad(day.m)}`,
        duration: String(duration),
        layout: "month_view" as const,
        ...(time ? { slot: zonedToUtcIso(day, time, props.timezone) } : {}),
      }
    : null;

  async function openCal(e: MouseEvent<HTMLAnchorElement>) {
    if (!calLink || !calConfig || e.metaKey || e.ctrlKey || e.shiftKey) return; // new tab still works
    e.preventDefault();
    try {
      const cal = await getCalApi({ namespace: CAL_NS });
      const look = calUi();
      cal("ui", { ...look, hideEventTypeDetails: false, layout: "month_view" });
      cal("modal", { calLink, config: { ...calConfig, theme: look.theme } });
    } catch {
      window.open(e.currentTarget.href, "_blank", "noopener");
    }
  }

  let href = "";
  if (day && time) {
    if (calLink && calConfig) {
      href = `https://cal.com/${calLink}?${new URLSearchParams(calConfig)}`;
    } else if (props.email) {
      const subject = t.mailSubject(props.callTitle, `${dayLabel} ${day.d}`, time, props.gmt);
      const body = t.mailBody(props.name.split(" ")[0], duration, props.callTitle, iso(day), time, props.gmt);
      href = `mailto:${props.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
  }

  return (
    <div className="bk">
      <div className="bk__host">
        <div className="bk__who">
          {props.avatar ? (
            <span className="mono mono--photo" data-size="md" aria-hidden="true">
              <img className="mono__img" src={props.avatar} alt="" width={36} height={36} loading="lazy" decoding="async" />
            </span>
          ) : (
            <span className="mono" data-size="md" aria-hidden="true">
              <span className="mono__t">{props.initials}</span>
            </span>
          )}
          <div>
            <div className="bk__name">{props.name}</div>
            <div className="bk__role">{props.role}</div>
          </div>
        </div>
        <div className="bk__title">{props.callTitle}</div>
        <p className="bk__body">{props.callBody}</p>
        <div className="bk__details">
          <div className="bk__row bk__row--split">
            <span className="bk__row">
              <Clock className="bk__icon" aria-hidden />
              {t.duration}
            </span>
            {props.durations.length < 2 ? (
              <span>{t.minutes(duration)}</span>
            ) : (
            <span className="seg">
              {props.durations.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={d === duration}
                  className="seg__opt"
                  data-active={d === duration}
                  onClick={() => setDuration(d)}
                >
                  {t.minutes(d)}
                </button>
              ))}
            </span>
            )}
          </div>
          <span className="bk__row">
            <Video className="bk__icon" aria-hidden />
            {props.meeting}
          </span>
          <span className="bk__row">
            <Globe className="bk__icon" aria-hidden />
            {props.timezone.replace(/_/g, " ")} · {props.gmt}
          </span>
        </div>
        <div className="bk__foot">
          <span className="bk__modes">{props.workModes}</span>
          {props.available && props.availableLabel && (
            <span className="badge" data-tone="success">
              <span className="badge__led" />
              <span className="badge__label">{props.availableLabel}</span>
            </span>
          )}
        </div>
      </div>

      <div className="bk__cal">
        <div className="bk__cal-head">
          <div className="bk__month" aria-live="polite">
            {monthName} <span>{view.y}</span>
          </div>
          <div className="bk__nav">
            <button
              type="button"
              className="bk__navbtn"
              aria-label={t.prevMonth}
              disabled={monthIndex <= 0}
              onClick={() => setView(addMonths(view.y, view.m, -1))}
            >
              <ChevronLeft aria-hidden />
            </button>
            <button
              type="button"
              className="bk__navbtn"
              aria-label={t.nextMonth}
              disabled={monthIndex >= MONTHS_AHEAD}
              onClick={() => setView(addMonths(view.y, view.m, 1))}
            >
              <ChevronRight aria-hidden />
            </button>
          </div>
        </div>
        <div className="bk__grid" role="grid" aria-label={`${monthName} ${view.y}`}>
          {t.weekdays.map((w) => (
            <span key={w} className="bk__wd" aria-hidden>
              {w}
            </span>
          ))}
          {cells.map((c, i) => {
            if (!c) return <span key={`b${i}`} className="day" data-state="blank" aria-hidden />;
            const open = isOpen(c);
            const selected = !!day && cmp(c, day) === 0;
            const state = selected ? "selected" : open ? "available" : "empty";
            return (
              <button
                key={iso(c)}
                type="button"
                className="day"
                data-state={state}
                disabled={!open}
                aria-pressed={selected}
                aria-label={new Date(Date.UTC(c.y, c.m - 1, c.d)).toLocaleDateString(intl, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  timeZone: "UTC",
                })}
                onClick={() => setDay(c)}
              >
                <span className="day__n">{c.d}</span>
                {cmp(c, today) === 0 && <span className="day__dot" />}
              </button>
            );
          })}
        </div>
        <div className="bk__legend">
          <span>
            <i className="bk__key bk__key--open" />
            {t.open}
          </span>
          <span>
            <i className="bk__key bk__key--sel" />
            {t.selected}
          </span>
          <span className="bk__count">
            {t.openDays(openDays)}
          </span>
        </div>
      </div>

      <div className="bk__slots">
        <div className="bk__slots-head">
          <div className="bk__month">
            {day ? (
              <>
                {dayLabel} <span>{day.d}</span>
              </>
            ) : (
              t.pickDay
            )}
          </div>
          <span className="bk__gmt">{props.gmt}</span>
        </div>
        <div className="bk__times">
          {props.times.map((slot) => (
            <button
              key={slot}
              type="button"
              aria-pressed={slot === time}
              className="chip"
              data-width="full"
              data-state={slot === time ? "selected" : "default"}
              disabled={!day}
              onClick={() => setTime(slot)}
            >
              <span className="chip__led" />
              <span className="chip__label">{slot}</span>
            </button>
          ))}
        </div>
        <div className="bk__confirm">
          {href ? (
            <a
              className="btn"
              data-variant="primary"
              data-size="md"
              data-width="full"
              data-icon-position="end"
              href={href}
              {...(calLink ? { target: "_blank", rel: "noopener", onClick: openCal } : {})}
            >
              <ArrowRight className="btn__icon" aria-hidden />
              <span className="btn__label">{t.confirm(time ?? "")}</span>
            </a>
          ) : (
            <button className="btn" data-variant="primary" data-size="md" data-width="full" disabled title={t.notSet}>
              <span className="btn__label">{time ? t.confirm(time) : t.pickTime}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
