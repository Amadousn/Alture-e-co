"use client";

import type { ReactNode } from "react";
import FrenchLayer from "./french-layer";
import { journalLine } from "./journal-copy";

// The Journal and its panels, in French when French is chosen.
const JournalFrench = ({ children }: { children: ReactNode }) => <FrenchLayer line={journalLine} className="contents">{children}</FrenchLayer>;

export default JournalFrench;
