const formatter = new Intl.DateTimeFormat("en-NG", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Lagos",
});

export function formatDateTime(iso: string): string {
  return formatter.format(new Date(iso));
}
