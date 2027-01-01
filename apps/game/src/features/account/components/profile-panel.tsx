import { LevelProgress } from "@/components/game/level-progress";
import { AsyncView } from "@/components/ui/async-view";
import { useAsyncData } from "@/hooks/use-async-data";
import { formatDate } from "@/lib/format";
import { useSessionStore } from "@/stores/session-store";

import { fetchProfile } from "../data/profile-api";
import { BattleHistory } from "./battle-history";

/**
 * How far the player has come: level, wins and losses, and the latest battles.
 *
 * @returns The panel.
 */
export function ProfilePanel() {
  const profile = useAsyncData(fetchProfile);
  const joined = useSessionStore((state) => state.account?.createdAt);

  return (
    <AsyncView state={profile}>
      {({ progress, record, battles }) => (
        <div className="flex flex-col gap-6 short:gap-3">
          <LevelProgress progress={progress} />
          <dl className="grid grid-cols-3 gap-3">
            <Fact name="Wins" value={String(record.wins)} />
            <Fact name="Losses" value={String(record.losses)} />
            <Fact name="Joined" value={joined === undefined ? "" : formatDate(joined)} />
          </dl>
          <BattleHistory battles={battles} />
        </div>
      )}
    </AsyncView>
  );
}

/**
 * One number of the profile.
 *
 * @param props - The number.
 * @param props.name - What it counts.
 * @param props.value - The number itself.
 * @returns The name above the value.
 */
function Fact({ name, value }: { name: string; value: string }) {
  return (
    <div className="bg-panel/86 px-4 py-2 short:py-0.5">
      <dt className="text-note font-medium text-muted uppercase">{name}</dt>
      <dd className="text-title font-extrabold">{value}</dd>
    </div>
  );
}
