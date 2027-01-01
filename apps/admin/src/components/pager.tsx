import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import type { Page } from "@/lib/types";

/** Props for {@link Pager}. */
export interface PagerProps {
  /** The list that is shown. */
  list: Page<unknown>;
  /** The number of its page. The first is 1. */
  page: number;
  /** Opens another page. */
  onChange: (page: number) => void;
}

/**
 * Leads through the pages of a list.
 *
 * @param props - See {@link PagerProps}.
 * @returns The buttons.
 */
export function Pager({ list: { total, size }, page, onChange }: PagerProps) {
  const last = Math.max(1, Math.ceil(total / size));
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
      <span>
        {formatNumber(total)} in total · page {page} of {last}
      </span>
      <span className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          <ChevronLeftIcon /> Previous
        </Button>
        <Button variant="outline" size="sm" disabled={page >= last} onClick={() => onChange(page + 1)}>
          Next <ChevronRightIcon />
        </Button>
      </span>
    </nav>
  );
}
