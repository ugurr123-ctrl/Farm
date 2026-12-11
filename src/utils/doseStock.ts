/** Track what actually left inventory, even when a dose is larger than remaining stock. */
export function updateDoseStock(
  current: number, capacity: number, previousDeducted: number, requestedDeduction: number,
): { remaining: number; deducted: number } {
  const clean = (n: number) => Number.isFinite(n) ? Math.max(0, n) : 0;
  const available = Math.min(clean(capacity), clean(current) + clean(previousDeducted));
  const deducted = Math.min(available, clean(requestedDeduction));
  return { remaining: available - deducted, deducted };
}
