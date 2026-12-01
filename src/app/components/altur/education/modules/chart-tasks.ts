// Module 2: each real chart the lesson shows becomes something to do on it.
// Every answer is read from the historical candles themselves (the swing points and
// zones computed in education-chart-data), never placed by hand.

import { SCENES, highsOf, lowsOf, type Pivot, type SceneId } from "@/utils/education-chart-data";
import type { Step } from "../intro/course";

const list = (scene: SceneId) => SCENES[scene].views[SCENES[scene].timeframe]!.candles;
const priceAt = (scene: SceneId, p: Pivot) => (p.kind === "high" ? list(scene)[p.i].h : list(scene)[p.i].l);
const usd = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
const time = (scene: SceneId, i: number) => {
    const d = new Date(list(scene)[i].t);
    const two = (n: number) => String(n).padStart(2, "0");
    return SCENES[scene].timeframe === "1d" ? `${d.getUTCDate()} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getUTCMonth()]}` : `${two(d.getUTCHours())}:${two(d.getUTCMinutes())} UTC`;
};

// Each pivot named against the one of the same kind before it: HH, HL, LH, LL.
function named(scene: SceneId) {
    const last: { high?: number; low?: number } = {};
    return SCENES[scene].pivots.map((p) => {
        const v = priceAt(scene, p);
        const before = last[p.kind];
        last[p.kind] = v;
        const label = before === undefined ? (p.kind === "high" ? "High" : "Low") : p.kind === "high" ? (v > before ? "HH" : "LH") : v > before ? "HL" : "LL";
        return { ...p, v, label, before };
    });
}

const minor = (scene: SceneId, kind: "high" | "low") => ({
    at: SCENES[scene].minors.filter((p) => p.kind === kind).map((p) => p.i),
    text: "That is a small turn inside a larger move, so it is not counted as a miss. The swing points here stand clear of the four candles on each side.",
});

function wrongFor(scene: SceneId, wanted: number[], kind: "high" | "low", word: string) {
    const all = named(scene);
    return (index: number) => {
        const hit = all.find((p) => p.i === index);
        if (hit && hit.kind !== kind) return `That is a swing ${hit.kind}, a ${hit.kind === "high" ? "peak" : "trough"}. ${word}`;
        if (hit && hit.kind === kind) return `That is a swing ${kind}, but it is the first one (${hit.label}): there is nothing before it to compare with. ${word}`;
        const near = wanted.find((i) => Math.abs(i - index) <= 2);
        if (near !== undefined) return `Close. The point you want is the one candle whose ${kind} stands ${kind === "high" ? "above" : "below"} everything around it. Look ${near > index ? "to the right" : "to the left"}.`;
        return `This candle is inside a move, not at a turning point. ${word}`;
    };
}

// ---- Structure: an uptrend is defined by its higher lows.
const up = named("uptrend");
const upHL = up.filter((p) => p.label === "HL");
const upFirstLow = up.find((p) => p.kind === "low")!;
const uptrend: Step = {
    id: "m2-uptrend-hl",
    kind: "pick",
    title: "The higher low",
    prompt: `Click the higher low: the trough where buyers stepped in above the previous low of ${usd(upFirstLow.v)}.`,
    stage: { kind: "chart", scene: "uptrend" },
    answers: upHL.map((p) => p.i),
    minor: minor("uptrend", "low"),
    wrong: wrongFor("uptrend", upHL.map((p) => p.i), "low", "Look for a trough that stayed above the first low."),
    right: `Yes. At ${time("uptrend", upHL[0].i)} price dipped to ${usd(upHL[0].v)} and turned up, above the earlier low of ${usd(upFirstLow.v)}. Buyers were willing to pay more than last time: that higher low is what keeps this an uptrend. If price later fell below it, the structure would no longer be an uptrend.`,
};

// ---- Structure: a downtrend is defined by its lower highs.
const down = named("downtrend");
const downLH = down.filter((p) => p.label === "LH");
const downFirstHigh = down.find((p) => p.kind === "high")!;
const downtrend: Step = {
    id: "m2-downtrend-lh",
    kind: "pick",
    title: "The lower highs",
    prompt: `Click the ${downLH.length === 2 ? "two" : downLH.length} lower highs: each bounce that stopped below the one before it, starting from the high of ${usd(downFirstHigh.v)}.`,
    stage: { kind: "chart", scene: "downtrend" },
    answers: downLH.map((p) => p.i),
    minor: minor("downtrend", "high"),
    wrong: wrongFor("downtrend", downLH.map((p) => p.i), "high", "Look for the bounces that ran out of strength lower each time."),
    right: `Yes. ${downLH.map((p) => `${usd(p.v)} at ${time("downtrend", p.i)}`).join(", then ")}: each bounce stopped below the last one, starting from ${usd(downFirstHigh.v)}. Sellers kept stepping in earlier. Lower highs are what keep this a downtrend; a bounce above the last one would be the first sign it is changing.`,
};

// ---- Ranges: the floor is where falls keep stopping at about the same price.
const sideLows = lowsOf(SCENES.sideways);
const sideways: Step = {
    id: "m2-range-floor",
    kind: "pick",
    title: "The floor of the range",
    prompt: `Click the ${sideLows.length === 3 ? "three" : sideLows.length} swing lows where price stopped falling and turned back up.`,
    stage: { kind: "chart", scene: "sideways" },
    answers: sideLows.map((p) => p.i),
    minor: minor("sideways", "low"),
    wrong: wrongFor("sideways", sideLows.map((p) => p.i), "low", "Look along the bottom of the chart, where each fall ran out."),
    right: `Yes. ${sideLows.map((p) => usd(priceAt("sideways", p))).join(", ")}: three falls that stopped within about ${usd(Math.max(...sideLows.map((p) => priceAt("sideways", p))) - Math.min(...sideLows.map((p) => priceAt("sideways", p))))} of each other, while the highs also stopped near the same level. Neither side took control: that is a range. Inside a range, the edges matter more than the middle.`,
};

// ---- Support and resistance: mark the support zone on the levels chart.
const supportZone = SCENES.levels.zones.find((z) => z.kind === "support")!;
const levelLows = lowsOf(SCENES.levels);
const levels: Step = {
    id: "m2-levels-support",
    kind: "zone",
    title: "Mark the support",
    prompt: "Click on the chart at the price where falling price kept turning up.",
    stage: { kind: "chart", scene: "levels" },
    zone: "support",
    right: `Yes. Price fell to ${levelLows.map((p) => usd(priceAt("levels", p))).join(", ")} and turned up each time, so support is the zone from ${usd(supportZone.from)} to ${usd(supportZone.to)}. It is a zone, not one exact price, because the turns land close together but not on the same dollar. A support that has held is worth watching. It is not a promise: zones do break.`,
};

// ---- Timeframes: the daily chart gives the levels everything else trades inside.
// The two highest daily highs, in order of time: on this chart they stand within a few hundred dollars of each other.
const dayHighs = highsOf(SCENES.horizon);
const ceiling = [...dayHighs].sort((a, b) => priceAt("horizon", b) - priceAt("horizon", a)).slice(0, 2).sort((a, b) => a.i - b.i);
const gap = Math.abs(priceAt("horizon", ceiling[0]) - priceAt("horizon", ceiling[1]));
const horizon: Step = {
    id: "m2-horizon-ceiling",
    kind: "pick",
    title: "The ceiling on the daily chart",
    prompt: "Near the top of this daily chart, price was turned back twice at almost the same price. Click those two daily highs.",
    stage: { kind: "chart", scene: "horizon" },
    answers: ceiling.map((p) => p.i),
    minor: minor("horizon", "high"),
    wrong: (index) => (Math.max(...ceiling.map((p) => p.i)) < index || index < ceiling[0].i - 20 ? "Look at the very top of the chart, in the last weeks: the two tallest peaks." : "That is not one of the two tallest peaks. Look for the two highs that reach almost the same price at the top."),
    right: `Yes. ${ceiling.map((p) => `${time("horizon", p.i)} at ${usd(priceAt("horizon", p))}`).join(", then ")}: two daily highs only ${usd(gap)} apart. Price was turned back from the same area twice, so on the daily chart there is a ceiling near ${usd(Math.round((priceAt("horizon", ceiling[0]) + priceAt("horizon", ceiling[1])) / 2 / 100) * 100)}. Anyone trading 15-minute candles up there is trading just under it, which is why the higher timeframe is read first.`,
};

export const CHART_TASKS: Partial<Record<SceneId, Step>> = { uptrend, downtrend, sideways, levels, horizon };
