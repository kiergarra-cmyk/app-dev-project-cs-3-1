import { cn } from "@/lib/utils";

export function Alert({ variant = "error", className, children }) {
  if (!children) return null;
  const styles = variant === "error"
    ? "border-red-200 bg-red-50 text-red-800"
    : "border-green-200 bg-green-50 text-green-800";
  return <div role="alert" className={cn("rounded-md border px-3 py-2 text-sm", styles, className)}>{children}</div>;
}
