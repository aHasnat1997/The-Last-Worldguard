import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";

import { Page } from "@/components/page";
import { Pager } from "@/components/pager";
import { QueryView } from "@/components/query-view";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatAgo, formatDate, formatId, formatShort } from "@/lib/format";
import { readPage } from "@/lib/read-page";
import type { PlayerRow } from "@/lib/types";

import { PlayerBadges } from "./player-badges";
import { fetchPlayers } from "./players-api";

const REFRESH_EVERY = 15_000;
/** Milliseconds without typing before the search starts. */
const TYPING_PAUSE = 300;

/** Props for {@link PlayerTable}. */
interface PlayerTableProps {
  /** The players to list. */
  players: readonly PlayerRow[];
}

/**
 * Lists players.
 *
 * @param props - See {@link PlayerTableProps}.
 * @returns The table.
 */
function PlayerTable({ players }: PlayerTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Player</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Hero</TableHead>
          <TableHead className="text-right">Level</TableHead>
          <TableHead className="text-right">Won / lost</TableHead>
          <TableHead className="text-right">Food</TableHead>
          <TableHead className="text-right">Medicine</TableHead>
          <TableHead className="text-right">Money</TableHead>
          <TableHead className="text-right">Coins</TableHead>
          <TableHead>Last seen</TableHead>
          <TableHead>Joined</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {players.map((player) => (
          <TableRow key={player.id}>
            <TableCell>
              <Link to={`/players/${String(player.id)}`} className="font-medium underline-offset-4 hover:underline">
                {player.name}
              </Link>
              <div className="text-xs text-muted-foreground">{player.email}</div>
            </TableCell>
            <TableCell>
              <PlayerBadges player={player} />
            </TableCell>
            <TableCell>{formatId(player.heroId)}</TableCell>
            <TableCell className="text-right tabular-nums">{player.level}</TableCell>
            <TableCell className="text-right tabular-nums">
              {player.wins} / {player.losses}
            </TableCell>
            {[player.food, player.medicine, player.money, player.coins].map((amount, index) => (
              <TableCell key={index} className="text-right tabular-nums">
                {formatShort(amount)}
              </TableCell>
            ))}
            <TableCell className="text-muted-foreground">
              {player.lastSeenAt === null ? "–" : formatAgo(player.lastSeenAt)}
            </TableCell>
            <TableCell className="text-muted-foreground">{formatDate(player.createdAt)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/**
 * Finds players.
 *
 * @returns The page.
 */
export function PlayersPage() {
  const [params, setParams] = useSearchParams();
  const page = readPage(params);
  const search = params.get("search") ?? "";
  const status = params.get("status") ?? "";
  const sort = params.get("sort") ?? "newest";
  const [typed, setTyped] = useState(search);

  const change = (name: string, value: string) =>
    setParams(
      (old) => {
        const next = new URLSearchParams(old);
        if (value === "") next.delete(name);
        else next.set(name, value);
        // Another filter has other pages.
        if (name !== "page") next.delete("page");
        return next;
      },
      { replace: name === "search" },
    );
  useEffect(() => {
    if (typed === search) return undefined;
    const timer = setTimeout(() => change("search", typed), TYPING_PAUSE);
    return () => clearTimeout(timer);
  });

  const query = new URLSearchParams({ page: String(page), search, status, sort }).toString();
  const players = useQuery({
    queryKey: ["players", query],
    queryFn: () => fetchPlayers(query),
    refetchInterval: REFRESH_EVERY,
    placeholderData: keepPreviousData,
  });
  return (
    <Page title="Players" description="Everybody who has an account.">
      <div role="search" className="flex flex-wrap gap-2">
        <Input
          type="search"
          aria-label="Name or email"
          placeholder="Name or email"
          className="max-w-72"
          value={typed}
          onChange={({ target }) => setTyped(target.value)}
        />
        <NativeSelect
          aria-label="Status"
          value={status}
          onChange={({ target }) => change("status", target.value)}
        >
          <NativeSelectOption value="">All players</NativeSelectOption>
          <NativeSelectOption value="online">Online now</NativeSelectOption>
          <NativeSelectOption value="blocked">Blocked</NativeSelectOption>
        </NativeSelect>
        <NativeSelect aria-label="Order" value={sort} onChange={({ target }) => change("sort", target.value)}>
          <NativeSelectOption value="newest">Newest first</NativeSelectOption>
          <NativeSelectOption value="lastSeen">Last seen</NativeSelectOption>
          <NativeSelectOption value="level">Highest level</NativeSelectOption>
          <NativeSelectOption value="wins">Most wins</NativeSelectOption>
          <NativeSelectOption value="money">Most money</NativeSelectOption>
        </NativeSelect>
      </div>
      <QueryView query={players}>
        {(list) => (
          <>
            <Card>
              <CardContent>
                <PlayerTable players={list.items} />
                {list.items.length === 0 && (
                  <p className="py-4 text-sm text-muted-foreground">No player fits these filters.</p>
                )}
              </CardContent>
            </Card>
            <Pager list={list} page={page} onChange={(next) => change("page", String(next))} />
          </>
        )}
      </QueryView>
    </Page>
  );
}
