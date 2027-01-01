import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { AuditList } from "@/components/audit-list";
import { Page } from "@/components/page";
import { Pager } from "@/components/pager";
import { QueryView } from "@/components/query-view";
import { Card, CardContent } from "@/components/ui/card";
import { send } from "@/lib/api";
import { readPage } from "@/lib/read-page";
import type { AuditEntry, Page as List } from "@/lib/types";

/**
 * Lists everything admins have done.
 *
 * @returns The page.
 */
export function AuditPage() {
  const [params, setParams] = useSearchParams();
  const page = readPage(params);
  const audit = useQuery({
    queryKey: ["audit", page],
    queryFn: () => send<List<AuditEntry>>("GET", `/audit?page=${String(page)}`),
    placeholderData: keepPreviousData,
  });
  return (
    <Page title="Audit log" description="Everything admins have done. Nobody can change it here.">
      <QueryView query={audit}>
        {(list) => (
          <>
            <Card>
              <CardContent>
                <AuditList entries={list.items} />
              </CardContent>
            </Card>
            <Pager list={list} page={page} onChange={(next) => setParams({ page: String(next) })} />
          </>
        )}
      </QueryView>
    </Page>
  );
}
