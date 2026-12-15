// Clock: the time, live, with the date, the week and how much of the day has passed. The time follows the phone's 12 or 24 hour setting.
const ink = { light: "#111318", dark: "#FFFFFF" }, gray = { light: "#111318B3", dark: "#FFFFFFB3" }, accent = { light: "#1E63D6", dark: "#7FA4FF" }, ground = { light: "#F4F5F7", dark: "#111318" };
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const root = { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL };
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const DAY = 86400000;
// The pictures ahead: one at each minute for an hour, and one at each midnight after.
const minutes = (now, n = 60) => { const m = Math.floor(now / 60000) * 60000; return Array.from({ length: n }, (_, i) => ({ at: m + (i + 1) * 60000 + 500, state: {} })); };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const dayStart = (now, add = 0) => { const d = new Date(now); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + add).getTime(); };
// ISO 8601 week number of a local date.
const isoWeek = now => { const d = new Date(now), t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7) + 3); const first = new Date(Date.UTC(t.getUTCFullYear(), 0, 4)); return 1 + Math.round(((t - first) / DAY - 3 + ((first.getUTCDay() + 6) % 7)) / 7); };
const says = (ctx, options) => formatOf(ctx.locale, { ...options, timeZone: ctx.timeZone }).format(new Date(ctx.now));
const clockText = (ctx, size) => Text({ date: ctx.now, style: "time", font: size, weight: "bold", color: ink, lineLimit: 1, minScale: 0.6 });
const line = (text, font, weight, o = {}) => Text(text, { font, weight, color: gray, lineLimit: 1, minScale: 0.7, ...o });

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 15,
  timeline(ctx) { return [...minutes(ctx.now), ...midnights(ctx.now)].sort((a, b) => a.at - b.at); },
  render(ctx) {
    const f = ctx.family, base = { ...root, align: "leading" };
    const weekday = says(ctx, { weekday: "long" }), date = says(ctx, { month: "long", day: "numeric" }), year = says(ctx, { year: "numeric" });
    const dayBar = Progress({ timerInterval: [dayStart(ctx.now), dayStart(ctx.now, 1)], tint: accent, maxWidth: "infinity" });
    if (f === "small") return VStack(base, line(says(ctx, { weekday: "short", month: "short", day: "numeric" }), 15, "semibold"), Spacer(), clockText(ctx, 34));
    if (f === "medium") return VStack(base, clockText(ctx, 48), line(weekday + " · " + date, 15, "semibold", { color: ink }), Spacer(), dayBar);
    // large and extraLarge: the hero, the date, the week with today ringed. extraLarge adds the day's hours as a grid.
    const now = new Date(ctx.now), idx = (now.getDay() + 6) % 7, hour = now.getHours();
    const week = Dots({ data: Array.from({ length: 7 }, (_, i) => (i < idx ? 1 : 0)), columns: 7, gap: 0.3, color: accent, today: idx, maxWidth: "infinity" });
    const weekLine = line("Week " + isoWeek(ctx.now), 13, "semibold", { padding: { top: 4 } });
    const hours = f === "extraLarge" ? [
      Spacer(),
      Dots({ data: Array.from({ length: 24 }, (_, h) => (h < hour ? 1 : h === hour ? 0.5 : 0)), columns: 6, gap: 0.3, color: accent, today: hour, maxWidth: "infinity" }),
      line("Day so far", 13, "regular", { padding: { top: 6 } }),
    ] : [dayBar];
    return VStack({ ...base, spacing: 6 }, clockText(ctx, 48), line(weekday, 20, "semibold", { color: ink, padding: { top: 6 } }), line(date + ", " + year, 15, "regular"),
      Spacer(), week, weekLine, Spacer(), ...hours);
  },
  lockScreen: {
    circular: ctx => Icon("clock", { font: 24 }),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(says(ctx, { weekday: "long" }), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.7 }),
      Text(says(ctx, { month: "long", day: "numeric" }), { font: 15, lineLimit: 1, minScale: 0.7 })),
    inline: ctx => Text(says(ctx, { weekday: "short", month: "short", day: "numeric" }), { lineLimit: 1, minScale: 0.6 }),
  },
};
