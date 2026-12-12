import { LogOut, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { formatDate, formatTime } from "@/lib/utils";

export function VisitorTable({ visitors, onTimeOut, onEdit, empty = "No visitors found." }) {
  if (!visitors.length) return <p className="py-8 text-center text-sm text-muted-foreground">{empty}</p>;

  return (
    <Table>
      <THead>
        <TR>
          <TH>Name</TH><TH>Date</TH><TH>Purpose</TH><TH>Time in</TH><TH>Time out</TH><TH>Status</TH>
          {(onTimeOut || onEdit) && <TH className="text-right">Actions</TH>}
        </TR>
      </THead>
      <TBody>
        {visitors.map((v) => (
          <TR key={v.visitor_id}>
            <TD className="font-medium">{v.full_name}</TD>
            <TD>{formatDate(v.visit_date)}</TD>
            <TD className="max-w-[260px] truncate" title={v.purpose}>{v.purpose}</TD>
            <TD>{formatTime(v.time_in)}</TD>
            <TD>{formatTime(v.time_out)}</TD>
            <TD>{v.time_out ? <Badge variant="muted">Left</Badge> : <Badge variant="success">Inside</Badge>}</TD>
            {(onTimeOut || onEdit) && (
              <TD className="text-right">
                <div className="flex justify-end gap-2">
                  {onEdit && <Button size="sm" variant="outline" onClick={() => onEdit(v)}><Pencil className="h-3.5 w-3.5" /> Edit</Button>}
                  {onTimeOut && !v.time_out && <Button size="sm" onClick={() => onTimeOut(v)}><LogOut className="h-3.5 w-3.5" /> Time out</Button>}
                </div>
              </TD>
            )}
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
