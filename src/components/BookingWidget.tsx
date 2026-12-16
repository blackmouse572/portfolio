import { useMemo, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Clock, Globe, Video } from "@gravity-ui/icons";

// The Cal-style booking card. Days and times come from the site settings; the booking
// itself is confirmed on Cal.com (or by email when no Cal link is set).

export interface BookingProps {
  name: string;
  role: string;
  initials: string;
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

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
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

export default function BookingWidget(props: BookingProps) {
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

  const monthName = new Date(Date.UTC(view.y, view.m - 1, 1)).toLocaleString("en-US", { month: "long", timeZone: "UTC" });
  const dayLabel = day
    ? new Date(Date.UTC(day.y, day.m - 1, day.d)).toLocaleString("en-US", { weekday: "short", timeZone: "UTC" })
    : "";

  let href = "";
  if (day && time) {
    if (props.calLink) {
      const q = new URLSearchParams({ date: iso(day), month: `${day.y}-${pad(day.m)}`, duration: String(duration) });
      href = `https://cal.com/${props.calLink.replace(/^\/+/, "")}?${q}`;
    } else if (props.email) {
      const subject = `${props.callTitle}: ${dayLabel} ${day.d} at ${time} (${props.gmt})`;
      const body = `Hi ${props.name.split(" ")[0]},\n\nCould we do a ${duration}-minute ${props.callTitle.toLowerCase()} on ${iso(day)} at ${time} ${props.gmt}?\n\nWhat I'm building:\n`;
      href = `mailto:${props.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
  }

  return (
    <div className="bk">
      <div className="bk__host">
        <div className="bk__who">
          <span className="mono" data-size="md" aria-hidden="true">
            <span className="mono__t">{props.initials}</span>
          </span>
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
              Duration
            </span>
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
                  {d}m
                </button>
              ))}
            </span>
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
              aria-label="Previous month"
              disabled={monthIndex <= 0}
              onClick={() => setView(addMonths(view.y, view.m, -1))}
            >
              <ChevronLeft aria-hidden />
            </button>
            <button
              type="button"
              className="bk__navbtn"
              aria-label="Next month"
              disabled={monthIndex >= MONTHS_AHEAD}
              onClick={() => setView(addMonths(view.y, view.m, 1))}
            >
              <ChevronRight aria-hidden />
            </button>
          </div>
        </div>
        <div className="bk__grid" role="grid" aria-label={`${monthName} ${view.y}`}>
          {WEEKDAYS.map((w) => (
            <span key={w} className="bk__wd" aria-hidden>
              {w.toUpperCase()}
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
                aria-label={new Date(Date.UTC(c.y, c.m - 1, c.d)).toLocaleDateString("en-US", {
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
            Open
          </span>
          <span>
            <i className="bk__key bk__key--sel" />
            Selected
          </span>
          <span className="bk__count">
            {openDays} open {openDays === 1 ? "day" : "days"}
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
              "Pick a day"
            )}
          </div>
          <span className="bk__gmt">{props.gmt}</span>
        </div>
        <div className="bk__times">
          {props.times.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={t === time}
              className="chip"
              data-width="full"
              data-state={t === time ? "selected" : "default"}
              disabled={!day}
              onClick={() => setTime(t)}
            >
              <span className="chip__led" />
              <span className="chip__label">{t}</span>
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
              {...(props.calLink ? { target: "_blank", rel: "noopener" } : {})}
            >
              <ArrowRight className="btn__icon" aria-hidden />
              <span className="btn__label">Confirm {time}</span>
            </a>
          ) : (
            <button className="btn" data-variant="primary" data-size="md" data-width="full" disabled title="Booking link not set yet">
              <span className="btn__label">{time ? `Confirm ${time}` : "Pick a time"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
