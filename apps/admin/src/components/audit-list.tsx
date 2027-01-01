import { Link } from "react-router";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime } from "@/lib/format";
import type { AuditEntry } from "@/lib/types";

const ACTIONS: Readonly<Record<string, string>> = {
  sign_in: "Signed in",
  password: "Changed the password",
  resources: "Gave resources",
  block: "Blocked a player",
  unblock: "Unblocked a player",
  analytics: "Changed PostHog",
};

/** Props for {@link AuditList}. */
export interface AuditListProps {
  /** What was done, latest first. */
  entries: readonly AuditEntry[];
}

/**
 * Lists what admins have done.
 *
 * @param props - See {@link AuditListProps}.
 * @returns The table.
 */
export function AuditList({ entries }: AuditListProps) {
  if (entries.length === 0) return <p className="text-sm text-muted-foreground">Nothing yet.</p>;
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Time</TableHead>
          <TableHead>Admin</TableHead>
          <TableHead>Action</TableHead>
          <TableHead>Player</TableHead>
          <TableHead>Details</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {entries.map(({ id, time, admin, action, accountId, accountName, detail }) => (
          <TableRow key={id}>
            <TableCell className="text-muted-foreground">{formatDateTime(time)}</TableCell>
            <TableCell>{admin}</TableCell>
            <TableCell>{ACTIONS[action] ?? action}</TableCell>
            <TableCell>
              {accountId !== 0 && (
                <Link to={`/players/${String(accountId)}`} className="underline underline-offset-4">
                  {accountName}
                </Link>
              )}
            </TableCell>
            <TableCell className="max-w-96 truncate text-muted-foreground" title={detail}>
              {detail}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
