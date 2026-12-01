// PUBLIC VERSION. Only the free part of the course is in this file: Module 1's first half in full,
// and lesson titles for the rest. The full course stays on the owner's computer and is never published.
// The seven modules of the Alture Education programme. A first draft, written
// to be reviewed and reworked module by module. Every lesson is short and is
// met by doing something: a question, a sort, an ordering, a calculator or a
// real historical Bitcoin chart. Nothing here is a signal, and nothing promises
// a result. Any number in the text is an example and is labelled as one.

import type { SceneId } from "@/utils/education-chart-data";
import { M1 } from "./module1";

export type Choice = { label: string; correct?: boolean; feedback: string };
export type Tool = "size" | "leverage" | "fees" | "rr" | "sessions" | "drawdown" | "checklist" | "orders" | "footprint" | "plan" | "book" | "margin" | "longshort" | "streak" | "ticket";

export type ModuleStep =
    | { kind: "read"; title: string; body: string[]; points?: [string, string][] }
    | { kind: "chart"; title: string; scene: SceneId; body: string[] }
    | { kind: "choice"; title: string; prompt: string; options: Choice[] }
    | { kind: "sort"; title: string; prompt: string; categories: string[]; items: { text: string; answer: string; why: string }[] }
    | { kind: "order"; title: string; prompt: string; items: string[]; why: string }
    | { kind: "tool"; title: string; tool: Tool; body: string[] }
    | { kind: "lab"; title: string; lab: "orders" | "risk" | "sim" | "read" | "short"; body: string[] }
    // The learner's own recap: what they did first time, and what to go back to.
    | { kind: "personal"; title: string }
    | { kind: "quiz"; title: string; questions: { prompt: string; options: Choice[] }[] }
    | { kind: "recap"; title: string; learned: string[]; terms: [string, string][] };

export type ModuleLesson = { title: string; summary: string; steps: ModuleStep[] };
export type Module = { n: number; title: string; line: string; lessons: ModuleLesson[]; locked?: { title: string; summary: string }[] };

// ---------------------------------------------------------------- Module 1

// ---------------------------------------------------------------- Module 2

const M2: Module = {
    "n": 2,
    "title": "Reading the Chart",
    "line": "Structure, trends and ranges, levels, and how several timeframes fit together.",
    "lessons": [
        {
            "title": "Structure",
            "summary": "Swing highs and lows, and what makes a trend.",
            "steps": []
        },
        {
            "title": "Ranges",
            "summary": "When the market goes sideways, and what a break looks like.",
            "steps": []
        },
        {
            "title": "Support and resistance",
            "summary": "Levels where price reacted before.",
            "steps": []
        },
        {
            "title": "Timeframes",
            "summary": "The higher timeframe sets the context; the lower one times the entry.",
            "steps": []
        }
    ]
};

const M3: Module = {
    "n": 3,
    "title": "Order Flow & Confirmation",
    "line": "Volume, the volume profile, the footprint, delta and CVD: seeing who is acting at a level.",
    "lessons": [
        {
            "title": "Volume",
            "summary": "How much traded, and where.",
            "steps": []
        },
        {
            "title": "The volume profile",
            "summary": "Volume by price: the point of control, the value area and low-volume nodes.",
            "steps": []
        },
        {
            "title": "The footprint",
            "summary": "Buyers and sellers inside each candle.",
            "steps": []
        },
        {
            "title": "Delta and CVD",
            "summary": "Who is pushing, and whether price agrees.",
            "steps": []
        }
    ]
};

const M4: Module = {
    "n": 4,
    "title": "AltureLock: The Rule System",
    "line": "Why rules come before trades, how to write them, and how AltureLock checks them.",
    "lessons": [
        {
            "title": "Why rules",
            "summary": "The decisions that go wrong are rarely the ones that were planned.",
            "steps": []
        },
        {
            "title": "Writing your rules",
            "summary": "Before, during and after the trade.",
            "steps": []
        },
        {
            "title": "Rules as alarms",
            "summary": "What AltureLock does, and what it never does.",
            "steps": []
        }
    ]
};

const M5: Module = {
    "n": 5,
    "title": "Strategy & Entries",
    "line": "A setup built from context, a level and a confirmation, with the stop and the target planned before the entry.",
    "lessons": [
        {
            "title": "The three parts of a setup",
            "summary": "Context, location, trigger.",
            "steps": []
        },
        {
            "title": "Two setups",
            "summary": "Continuation and reversal.",
            "steps": []
        },
        {
            "title": "Stop, target and reward to risk",
            "summary": "The plan is complete before the entry.",
            "steps": []
        }
    ]
};

const M6: Module = {
    "n": 6,
    "title": "Live Practice, Guided",
    "line": "Practising with small risk, reviewing every trade, and reading your own results.",
    "lessons": [
        {
            "title": "Practice before size",
            "summary": "Small risk until the process is repeatable.",
            "steps": []
        },
        {
            "title": "Reviewing a trade",
            "summary": "Grade the decision, not the result.",
            "steps": []
        },
        {
            "title": "Reading your statistics",
            "summary": "What the journal tells you after twenty trades and more.",
            "steps": []
        }
    ]
};

const M7: Module = {
    "n": 7,
    "title": "Trading for Real",
    "line": "Risk over a whole account, the psychology of streaks, funded accounts, and a routine that lasts.",
    "lessons": [
        {
            "title": "Risk across the account",
            "summary": "Daily and weekly limits, and correlated positions.",
            "steps": []
        },
        {
            "title": "Psychology of streaks",
            "summary": "Losing streaks are normal; the response is what matters.",
            "steps": []
        },
        {
            "title": "Funded accounts",
            "summary": "How prop firm evaluations work, and their rules.",
            "steps": []
        },
        {
            "title": "A routine that lasts",
            "summary": "Before, during and after the session.",
            "steps": []
        }
    ]
};

export const PROGRAMME: Module[] = [M1, M2, M3, M4, M5, M6, M7];
