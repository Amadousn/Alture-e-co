"use client";
import { useEffect, useState } from "react";

// A private preview link (a temporary tunnel to the local site) shows no contact details:
// no email, no social accounts, no contact section. The real site is unchanged.
export function usePrivateShare() {
    const [on, setOn] = useState(false);
    useEffect(() => {
        try { setOn(window.location.hostname.endsWith(".trycloudflare.com")); } catch {}
    }, []);
    return on;
}
