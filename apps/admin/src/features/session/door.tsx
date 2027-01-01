import type { ReactNode } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/** Props for {@link Door}. */
export interface DoorProps {
  /** The heading. */
  title: string;
  /** What to do. */
  description: string;
  /** The form. */
  children: ReactNode;
}

/**
 * The frame of everything that comes before the dashboard.
 *
 * @param props - See {@link DoorProps}.
 * @returns The page.
 */
export function Door({ title, description, children }: DoorProps) {
  return (
    <main className="grid min-h-svh place-items-center p-4">
      <title>{`${title} · Worldguard admin`}</title>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <img src="/icon.png" alt="" className="mb-2 size-12 rounded-lg" />
          <CardTitle>
            <h1>{title}</h1>
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </main>
  );
}
