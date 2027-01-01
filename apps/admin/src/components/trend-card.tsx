import { ChartColumnIcon, TableIcon } from "lucide-react";
import { useState } from "react";
import { Bar, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts";

import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatNumber, formatShort } from "@/lib/format";

/** In this order they are easy to tell apart, also with color blindness. */
const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"] as const;

/** Props for {@link TrendCard}. */
export interface TrendCardProps<Key extends string> {
  /** What the chart shows. */
  title: string;
  /** How to read it. */
  description: string;
  /** One entry for each moment, oldest first. */
  data: readonly (Readonly<Record<Key, number>> & {
    /** The moment, already written out. */
    at: string;
  })[];
  /** What is drawn: its key in the data and its name. At most three. */
  series: readonly (readonly [key: Key, name: string])[];
  /** Columns for amounts of a period, lines for everything that goes up and down. */
  kind: "columns" | "lines";
}

/**
 * Shows how numbers change over time, as a chart or as a table.
 *
 * @param props - See {@link TrendCardProps}.
 * @returns The card.
 */
export function TrendCard<Key extends string>({ title, description, data, series, kind }: TrendCardProps<Key>) {
  const [isTable, setIsTable] = useState(false);
  const config: ChartConfig = Object.fromEntries(
    series.map(([key, label], index) => [key, { label, color: COLORS[index] }]),
  );
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
        <CardAction>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Show "${title}" as a ${isTable ? "chart" : "table"}`}
            onClick={() => setIsTable(!isTable)}
          >
            {isTable ? <ChartColumnIcon /> : <TableIcon />}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {isTable ? (
          <div className="h-64 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  {series.map(([key, name]) => (
                    <TableHead key={key} className="text-right">
                      {name}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.toReversed().map((entry) => (
                  <TableRow key={entry.at}>
                    <TableCell>{entry.at}</TableCell>
                    {series.map(([key]) => (
                      <TableCell key={key} className="text-right tabular-nums">
                        {formatNumber(entry[key])}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <ChartContainer config={config} className="aspect-auto h-64 w-full">
            <ComposedChart data={[...data]} margin={{ left: 0, right: 8, top: 8 }} accessibilityLayer>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="at" tickLine={false} axisLine={false} minTickGap={40} tickMargin={8} />
              <YAxis
                width={44}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                tickFormatter={formatShort}
              />
              <ChartTooltip content={<ChartTooltipContent />} isAnimationActive={false} />
              {series.length > 1 && <ChartLegend content={<ChartLegendContent />} />}
              {series.map(([key]) =>
                kind === "columns" ? (
                  <Bar
                    key={key}
                    dataKey={key}
                    fill={`var(--color-${key})`}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                    isAnimationActive={false}
                  />
                ) : (
                  <Line
                    key={key}
                    dataKey={key}
                    stroke={`var(--color-${key})`}
                    strokeWidth={2}
                    type="linear"
                    dot={false}
                    activeDot={{ r: 4 }}
                    isAnimationActive={false}
                  />
                ),
              )}
            </ComposedChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
