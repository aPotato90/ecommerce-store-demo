/** Short stock note for product tiles; nothing when stock is healthy. */
export function StockBadge({ stock }: { stock: number }) {
  if (stock > 5) return null;
  return (
    <span className="rounded-full bg-card px-3 py-1 text-[0.8125rem] font-medium text-foreground">
      {stock === 0 ? "Sold out" : `Only ${stock} left`}
    </span>
  );
}
