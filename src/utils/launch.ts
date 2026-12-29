// What is open on the site. Both stay closed until the owner opens them:
// the demo while it is being finished, and logging in until access begins.
// To open one, set the variable to "open" (in .env locally, or on the host)
// and restart; nothing else needs to change.
export const DEMO_OPEN = process.env.NEXT_PUBLIC_ALTURELOCK_DEMO === "open";
export const LOGIN_OPEN = process.env.NEXT_PUBLIC_ALTURELOCK_LOGIN === "open";
// Purchases stay closed until the launch: set NEXT_PUBLIC_ALTURE_SALES to "open" on that day.
export const SALES_OPEN = process.env.NEXT_PUBLIC_ALTURE_SALES === "open";
// No date is shown anywhere: the owner opens when it is ready.
export const OPENING = "Opening soon";
