"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useLanguage } from "./language-context";
import { introLine } from "./intro-copy";

// Shows everything inside it in French when French is chosen, from the lines of intro-copy.ts.
// Works on the text already on screen, so the lessons, charts and simulator keep one source in English.
// The English of each text is kept, and put back when the language changes.
const ATTRIBUTES = ["aria-label", "placeholder", "title", "alt"];
type Kept = { from: string; to: string };

const FrenchLayer = ({ children, line = introLine, className }: { children: ReactNode; line?: (text: string) => string; className?: string }) => {
    const box = useRef<HTMLDivElement>(null);
    const { language } = useLanguage();
    useLayoutEffect(() => {
        const root = box.current;
        if (!root || language !== "fr") return;
        const texts = new Map<Text, Kept>();
        const labels = new Map<Element, Record<string, Kept>>();
        const text = (node: Text) => {
            const now = node.nodeValue ?? "";
            if (texts.get(node)?.to === now || !/[A-Za-z]{2}/.test(now)) return;
            const [, before, middle, after] = now.match(/^(\s*)([\s\S]*?)(\s*)$/)!;
            const french = line(middle);
            if (french === middle) return;
            const to = before + french + after;
            texts.set(node, { from: now, to });
            node.nodeValue = to;
        };
        const label = (el: Element) => {
            for (const name of ATTRIBUTES) {
                const now = el.getAttribute(name);
                const kept = labels.get(el) ?? {};
                if (!now || kept[name]?.to === now) continue;
                const to = line(now);
                if (to === now) continue;
                labels.set(el, { ...kept, [name]: { from: now, to } });
                el.setAttribute(name, to);
            }
        };
        const walk = (node: Node) => {
            if (node instanceof Text) return text(node);
            if (!(node instanceof Element) || node.tagName === "STYLE" || node.tagName === "SCRIPT" || node.tagName === "TEXTAREA") return label(node as Element);
            // A layer inside this one looks after its own text: "Mar" must not go from Tuesday to March.
            if (node !== root && node.hasAttribute("data-french")) return;
            label(node);
            node.childNodes.forEach(walk);
        };
        walk(root);
        const watch = new MutationObserver((changes) => {
            for (const change of changes) {
                const at = change.target instanceof Element ? change.target : change.target.parentElement;
                if (at?.closest("[data-french]") !== root) continue;
                if (change.type === "childList") change.addedNodes.forEach(walk);
                else if (change.type === "attributes") label(change.target as Element);
                else walk(change.target);
            }
            for (const node of texts.keys()) if (!node.isConnected) texts.delete(node);
            for (const el of labels.keys()) if (!el.isConnected) labels.delete(el);
        });
        watch.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });
        return () => {
            watch.disconnect();
            texts.forEach(({ from, to }, node) => { if (node.nodeValue === to) node.nodeValue = from; });
            labels.forEach((kept, el) => Object.entries(kept).forEach(([name, { from, to }]) => { if (el.getAttribute(name) === to) el.setAttribute(name, from); }));
        };
    }, [language, line]);
    return <div ref={box} data-french="" className={className} lang={language === "fr" ? "fr" : undefined}>{children}</div>;
};

export default FrenchLayer;
