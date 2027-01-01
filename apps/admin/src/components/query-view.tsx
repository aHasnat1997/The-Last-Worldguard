import type { UseQueryResult } from "@tanstack/react-query";
import { RotateCwIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { explain } from "@/lib/api";

/** Props for {@link QueryView}. */
export interface QueryViewProps<T> {
  /** The request. */
  query: UseQueryResult<T>;
  /** Shows the answer. */
  children: (data: T) => ReactNode;
  /** Reserves the space of the answer while it loads. */
  className?: string;
}

/**
 * Shows an answer of the server, or that it is loading or has failed. Old
 * numbers stay when refreshing fails, with a note that they are old.
 *
 * @param props - See {@link QueryViewProps}.
 * @returns The answer.
 */
export function QueryView<T>({ query, children, className = "h-64" }: QueryViewProps<T>) {
  const { data, error, isFetching } = query;
  const failure = error && (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm"
    >
      <span>
        {explain(error)}
        {data !== undefined && " These numbers are not up to date."}
      </span>
      <Button variant="outline" size="sm" disabled={isFetching} onClick={() => void query.refetch()}>
        <RotateCwIcon /> Try again
      </Button>
    </div>
  );
  if (data !== undefined) {
    return (
      <>
        {failure}
        {children(data)}
      </>
    );
  }
  return failure ?? <Skeleton className={`w-full rounded-xl ${className}`} aria-label="Loading" />;
}
