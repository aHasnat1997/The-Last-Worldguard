import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router";

import { BattleStatus } from "@/components/battle-status";
import { Page } from "@/components/page";
import { Pager } from "@/components/pager";
import { QueryView } from "@/components/query-view";
import { Card, CardContent } from "@/components/ui/card";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { send } from "@/lib/api";
import { formatDateTime, formatId } from "@/lib/format";
import { readPage } from "@/lib/read-page";
import type { Battle, Page as List } from "@/lib/types";

/** A battle with its player. */
interface BattleRow extends Battle {
  /** The account of the player. */
  accountId: number;
  /** The name of the player. */
  name: string;
}

/**
 * Lists the battles of all players, latest first.
 *
 * @returns The page.
 */
export function BattlesPage() {
  const [params, setParams] = useSearchParams();
  const page = readPage(params);
  const status = params.get("status") ?? "";
  const query = new URLSearchParams({ page: String(page), status }).toString();
  const battles = useQuery({
    queryKey: ["battles", query],
    queryFn: () => send<List<BattleRow>>("GET", `/battles?${query}`),
    placeholderData: keepPreviousData,
  });
  return (
    <Page
      title="Battles"
      description="Every battle against the computer. Online fights are not saved."
      actions={
        <NativeSelect
          aria-label="Status"
          value={status}
          onChange={({ target }) => setParams(target.value === "" ? {} : { status: target.value })}
        >
          <NativeSelectOption value="">All battles</NativeSelectOption>
          <NativeSelectOption value="won">Won</NativeSelectOption>
          <NativeSelectOption value="lost">Lost</NativeSelectOption>
          <NativeSelectOption value="open">Open</NativeSelectOption>
        </NativeSelect>
      }
    >
      <QueryView query={battles}>
        {(list) => (
          <>
            <Card>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Started</TableHead>
                      <TableHead>Player</TableHead>
                      <TableHead>Hero</TableHead>
                      <TableHead>Opponent</TableHead>
                      <TableHead>Result</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {list.items.map((battle) => (
                      <TableRow key={battle.id}>
                        <TableCell className="text-muted-foreground">{formatDateTime(battle.startedAt)}</TableCell>
                        <TableCell>
                          <Link
                            to={`/players/${String(battle.accountId)}`}
                            className="underline underline-offset-4"
                          >
                            {battle.name}
                          </Link>
                        </TableCell>
                        <TableCell>
                          {formatId(battle.heroId)}, level {battle.playerLevel}
                        </TableCell>
                        <TableCell>
                          {formatId(battle.opponentId)}, level {battle.opponentLevel}
                        </TableCell>
                        <TableCell>
                          <BattleStatus status={battle.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {list.items.length === 0 && <p className="py-4 text-sm text-muted-foreground">No battles.</p>}
              </CardContent>
            </Card>
            <Pager
              list={list}
              page={page}
              onChange={(next) => setParams({ ...(status && { status }), page: String(next) })}
            />
          </>
        )}
      </QueryView>
    </Page>
  );
}
