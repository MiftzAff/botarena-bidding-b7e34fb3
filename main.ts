// Deterministic BotArena bidding strategy.
// State: { order: { size, ceiling }, cost, capacityLeft, ordersLeft, ... }
// cost is the order's total cost (3 points per capacity unit). A valid bid
// is a whole number with cost < bid <= ceiling and capacityLeft >= size;
// returning null passes. Same state in, same bid out: no randomness, no
// clock, no network, no hidden state between calls.
//
// How it chooses: it values an order by headroom per capacity unit
// ((ceiling - cost) / size). Early, with many orders left, it passes thin
// orders to save its 24 capacity for denser ones. Its margin share rises
// as capacity gets scarce relative to orders remaining, and in the last
// few orders it bids cost + 1 so leftover capacity is never stranded.
export function bid(state: any): number | null {
  const { order, capacityLeft, ordersLeft } = state;
  const cost = state.cost ?? 3 * order.size;
  if (capacityLeft < order.size || order.ceiling <= cost) return null;
  const headroom = order.ceiling - cost;
  const perUnit = headroom / order.size;
  if (ordersLeft > 8 && perUnit < 1.7) return null;
  if (ordersLeft > 4 && perUnit < 1.1) return null;
  if (ordersLeft <= 3) return cost + 1;
  const scarcity = capacityLeft / (ordersLeft + 1);
  const share = scarcity > 1.8 ? 0.28 : scarcity > 1.2 ? 0.4 : scarcity > 0.8 ? 0.5 : 0.6;
  return Math.min(order.ceiling, cost + Math.max(1, Math.round(headroom * share)));
}
export default bid;
// Self-check when run directly: prints a small deterministic sample.
if (import.meta.url === `file://${process.argv[1]}`) {
  const samples = [
    { order: { size: 2, ceiling: 20 }, cost: 6, capacityLeft: 24, ordersLeft: 29 },
    { order: { size: 5, ceiling: 16 }, cost: 15, capacityLeft: 24, ordersLeft: 29 },
    { order: { size: 1, ceiling: 28 }, cost: 3, capacityLeft: 3, ordersLeft: 2 },
    { order: { size: 5, ceiling: 28 }, cost: 15, capacityLeft: 4, ordersLeft: 10 },
  ];
  for (const s of samples) console.log(JSON.stringify(s), "->", bid(s));
}
