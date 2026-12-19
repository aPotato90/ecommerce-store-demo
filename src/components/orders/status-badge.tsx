import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS, type OrderStatus } from "@/lib/orders/status";
import { cn } from "@/lib/utils";

const STYLES: Record<OrderStatus, string> = {
  paid: "bg-primary text-primary-foreground",
  processing: "bg-secondary text-secondary-foreground",
  shipped: "bg-surface text-surface-ink",
  delivered: "bg-foreground text-background",
  cancelled: "bg-transparent text-muted-foreground line-through",
};

export function StatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  return (
    <Badge className={cn("text-step-small h-7 px-2.5", STYLES[status], className)}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}
