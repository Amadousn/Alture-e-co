// Education prices, in cents, read by the payment page and by every page that shows them.
// Prices are decided by the owner; change them only on her word.
export const EDUCATION_PRICE = 124900;
export const MENTORSHIP_PRICE = 500000;
export const usd = (cents: number) => `$${(cents / 100).toLocaleString("en-US")}`;
