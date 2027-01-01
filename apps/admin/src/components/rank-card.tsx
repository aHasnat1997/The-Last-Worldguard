import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNumber } from "@/lib/format";

const PERCENT = 100;

/** Props for {@link RankCard}. */
export interface RankCardProps {
  /** What is ranked. */
  title: string;
  /** What the numbers count. */
  description: string;
  /** The entries, largest first. */
  entries: readonly {
    /** The name to show. */
    name: string;
    /** How many. */
    count: number;
  }[];
}

/**
 * Compares a few things by their size.
 *
 * @param props - See {@link RankCardProps}.
 * @returns The card.
 */
export function RankCard({ title, description, entries }: RankCardProps) {
  const largest = Math.max(1, ...entries.map(({ count }) => count));
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {entries.length === 0 && <p className="text-sm text-muted-foreground">Nothing yet.</p>}
        <ol className="flex flex-col gap-3">
          {entries.map(({ name, count }) => (
            <li key={name} className="text-sm">
              <div className="mb-1 flex justify-between gap-4">
                <span className="truncate" title={name}>
                  {name}
                </span>
                <span className="tabular-nums">{formatNumber(count)}</span>
              </div>
              <div className="h-1.5 rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-chart-1"
                  style={{ width: `${(count / largest) * PERCENT}%` }}
                />
              </div>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
