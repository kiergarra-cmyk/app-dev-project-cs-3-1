import { cn } from "@/lib/utils";

export const Table = ({ className, ...p }) => (
  <div className="w-full overflow-x-auto"><table className={cn("w-full text-sm", className)} {...p} /></div>
);
export const THead = (p) => <thead className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground" {...p} />;
export const TBody = (p) => <tbody className="[&_tr]:border-b [&_tr]:border-border [&_tr:last-child]:border-0" {...p} />;
export const TR = ({ className, ...p }) => <tr className={cn("hover:bg-muted/50", className)} {...p} />;
export const TH = ({ className, ...p }) => <th className={cn("px-3 py-2 font-medium", className)} {...p} />;
export const TD = ({ className, ...p }) => <td className={cn("px-3 py-3 align-middle", className)} {...p} />;
