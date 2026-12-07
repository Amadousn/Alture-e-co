import Link from "next/link";
import WorkspaceShell from "./workspace-shell";

// Shown to a customer whose plan does not include the Terminal.
const TerminalLocked = () => (
    <WorkspaceShell>
        <div className="max-w-xl py-16">
            <h1 className="text-2xl font-medium tracking-tight text-white">The Terminal is not in your plan.</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-white/60">It comes with the Terminal and AltureLock plans.</p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm">
                <Link href="/alturelock/journal" className="border-b border-white/30 text-white hover:border-white">Open your Journal</Link>
                <Link href="/alturelock#pricing" className="border-b border-white/30 text-white/70 hover:border-white">See the plans</Link>
            </div>
        </div>
    </WorkspaceShell>
);

export default TerminalLocked;
