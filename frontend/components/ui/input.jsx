import { cn } from "@/lib/utils";

const base =
  "flex h-10 w-full rounded-md border border-input bg-card px-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";

export function Input({ className, ...props }) {
  return <input className={cn(base, className)} {...props} />;
}
export function Select({ className, children, ...props }) {
  return <select className={cn(base, className)} {...props}>{children}</select>;
}
export function Textarea({ className, ...props }) {
  return <textarea className={cn(base, "h-auto min-h-[72px] py-2", className)} {...props} />;
}
export function Label({ className, ...props }) {
  return <label className={cn("text-sm font-medium leading-none", className)} {...props} />;
}
