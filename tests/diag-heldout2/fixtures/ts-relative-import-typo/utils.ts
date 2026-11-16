export function formatUptime(s: number): string {
  return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
}
