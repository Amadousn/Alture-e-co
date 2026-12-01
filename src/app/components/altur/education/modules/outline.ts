// The public outline of the programme: module numbers, titles and lesson titles only.
// Built on the server from the full content and handed to public pages, so the lessons
// themselves (paid content) are never sent to a visitor's browser.
// Import only the type in client components; call toOutline on the server.

import type { Module } from "./content";

export type OutlineModule = { n: number; title: string; lessons: { title: string }[] };

export const toOutline = (list: Module[]): OutlineModule[] =>
    list.map((m) => ({ n: m.n, title: m.title, lessons: m.lessons.map((l) => ({ title: l.title })) }));
