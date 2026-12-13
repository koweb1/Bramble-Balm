// Money is stored as integer kobo and displayed in naira.
const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

export function formatNaira(kobo: number): string {
  return naira.format(kobo / 100);
}

export function nairaToKobo(amount: number): number {
  return Math.round(amount * 100);
}
