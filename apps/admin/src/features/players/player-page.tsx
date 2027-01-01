import { useQuery } from "@tanstack/react-query";
import { ArrowLeftIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link, useParams } from "react-router";

import { AuditList } from "@/components/audit-list";
import { BattleStatus } from "@/components/battle-status";
import { Page } from "@/components/page";
import { QueryView } from "@/components/query-view";
import { StatStrip } from "@/components/stat-strip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatAgo, formatDate, formatDateTime, formatId, formatNumber } from "@/lib/format";

import { BlockDialog } from "./block-dialog";
import { GiveDialog } from "./give-dialog";
import { PlayerBadges } from "./player-badges";
import { fetchPlayer, type PlayerDetail } from "./players-api";

const REFRESH_EVERY = 15_000;

/** Props for {@link Facts}. */
interface FactsProps {
  /** The heading. */
  title: string;
  /** Names and values. */
  facts: readonly (readonly [name: string, value: ReactNode])[];
}

/**
 * Lists a few facts.
 *
 * @param props - See {@link FactsProps}.
 * @returns The card.
 */
function Facts({ title, facts }: FactsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col divide-y text-sm">
          {facts.map(([name, value]) => (
            <div key={name} className="flex justify-between gap-4 py-2">
              <dt className="text-muted-foreground">{name}</dt>
              <dd className="min-w-0 truncate text-right">{value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

/** Props for the parts that show a player. */
interface DetailProps {
  /** The player. */
  detail: PlayerDetail;
}

/**
 * Lists the latest battles.
 *
 * @param props - See {@link DetailProps}.
 * @returns The table.
 */
function Battles({ detail: { battles } }: DetailProps) {
  if (battles.length === 0) return <p className="text-sm text-muted-foreground">No battles yet.</p>;
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Started</TableHead>
          <TableHead>Hero</TableHead>
          <TableHead>Opponent</TableHead>
          <TableHead>Result</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {battles.map((battle) => (
          <TableRow key={battle.id}>
            <TableCell className="text-muted-foreground">{formatDateTime(battle.startedAt)}</TableCell>
            <TableCell>{formatId(battle.heroId)}</TableCell>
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
  );
}

/**
 * Shows everything about a player.
 *
 * @param props - See {@link DetailProps}.
 * @returns The page.
 */
function Detail({ detail }: DetailProps) {
  const { account, player, canFight, devices, activeDays, audit } = detail;
  const { avatar, planet, progress, choices } = player;
  return (
    <Page
      title={account.name}
      description={account.email}
      actions={
        <div className="flex gap-2">
          <GiveDialog player={account} />
          <BlockDialog player={account} />
        </div>
      }
    >
      {account.blockedAt !== null && (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm">
          Blocked since {formatDateTime(account.blockedAt)}.{" "}
          {account.blockReason === "" ? "No reason was given." : `Reason: ${account.blockReason}`}
        </p>
      )}
      <StatStrip
        label="Resources"
        stats={[
          { label: "Food", value: formatNumber(account.food) },
          { label: "Medicine", value: formatNumber(account.medicine) },
          { label: "Money", value: formatNumber(account.money) },
          { label: "Coins", value: formatNumber(account.coins) },
          {
            label: "Level",
            value: account.level,
            note: `${formatNumber(progress.experience)} of ${formatNumber(progress.goal)} experience`,
          },
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <Facts
          title="Account"
          facts={[
            ["Status", <PlayerBadges key="status" player={account} />],
            ["Player number", account.id],
            ["Joined", formatDate(account.createdAt)],
            ["Last seen", account.lastSeenAt === null ? "–" : formatAgo(account.lastSeenAt)],
            ["Active days", activeDays],
            ["Signed-in devices", devices],
          ]}
        />
        <Facts
          title="Planet"
          facts={[
            ["Name", choices.planetName ?? "That of the hero"],
            ...planet.needs.map(
              ({ id, value, isLow }) => [formatId(id), `${String(value)}%${isLow ? " (low)" : ""}`] as const,
            ),
            ["Can fight", canFight ? "Yes" : "No"],
            ...planet.buildings.map(({ id, level }) => [formatId(id), `Level ${String(level)}`] as const),
          ]}
        />
        <Facts
          title="Hero"
          facts={[
            ["Hero", formatId(account.heroId)],
            ["Won / lost", `${formatNumber(account.wins)} / ${formatNumber(account.losses)}`],
            ...avatar.powers.map(({ id, level }) => [formatId(id), `Level ${String(level)}`] as const),
          ]}
        />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Latest battles</CardTitle>
        </CardHeader>
        <CardContent>
          <Battles detail={detail} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>What admins did</CardTitle>
        </CardHeader>
        <CardContent>
          <AuditList entries={audit} />
        </CardContent>
      </Card>
    </Page>
  );
}

/**
 * Shows the player of the address.
 *
 * @returns The page.
 */
export function PlayerPage() {
  const { id = "" } = useParams();
  const query = useQuery({
    queryKey: ["player", id],
    queryFn: () => fetchPlayer(id),
    refetchInterval: REFRESH_EVERY,
  });
  return (
    <div className="flex flex-col gap-4">
      <Link to="/players" className="flex items-center gap-1 self-start text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" /> Players
      </Link>
      <QueryView query={query}>{(detail) => <Detail detail={detail} />}</QueryView>
    </div>
  );
}
