export const OUT_OF_STOCK_MESSAGE = "This product is currently out of stock. Please check back later.";

export function getStockIssue(stock: number, quantity = 1): string | null {
  if (!Number.isFinite(stock) || stock <= 0) return OUT_OF_STOCK_MESSAGE;
  if (quantity > stock) return `Only ${stock} item${stock === 1 ? " is" : "s are"} available. Please update your cart.`;
  return null;
}
