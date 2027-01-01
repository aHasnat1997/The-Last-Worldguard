import { useEffect, useEffectEvent } from "react";
import { useLocation, useNavigate } from "react-router";

import { HeroPortrait } from "@/components/game/hero-portrait";
import { Dialog } from "@/components/ui/dialog";
import { playEffect, prepareEffects } from "@/lib/audio/effects";
import { onMixerReady } from "@/lib/audio/mixer";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { sendOnline } from "@/lib/online/connection";
import { selectIsFighting, useMatchStore } from "@/stores/match-store";
import { useOnlineStore } from "@/stores/online-store";
import { selectFightBlock, usePlayerStore } from "@/stores/player-store";
import { useSessionStore } from "@/stores/session-store";

const LOBBY = "/multiplayer";
/** The pages of an online fight. Anywhere else, the player has left it. */
const FIGHT_PAGES: readonly string[] = ["/fight", "/result"];

/**
 * Keeps the player connected on every screen: shows challenges of others at
 * once, and opens the fight when one is accepted.
 *
 * @returns The challenge, if there is one.
 */
export function OnlineHost() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isSignedIn = useSessionStore((state) => state.account !== null);
  const connect = useOnlineStore((state) => state.connect);
  const isConnected = useOnlineStore((state) => state.isConnected);
  const fightId = useMatchStore((state) => state.challenge?.online?.id);
  const isBusy = useMatchStore((state) => selectIsFighting(state) && !state.challenge?.online);

  useEffect(() => (isSignedIn ? connect() : undefined), [isSignedIn, connect]);
  // Nobody should be asked in the middle of a fight, where a wrong key costs the stake.
  useEffect(() => {
    if (isConnected) sendOnline({ type: "busy", busy: isBusy });
  }, [isConnected, isBusy]);

  const followFight = useEffectEvent((id: number | undefined) => {
    if (id !== undefined) void navigate("/fight");
    // Cancelled without a winner. The lobby says why.
    else if (pathname === "/fight" && useOnlineStore.getState().notice !== null) {
      void navigate(LOBBY, { replace: true });
    }
  });
  useEffect(() => followFight(fightId), [fightId]);

  const leaveBehind = useEffectEvent((page: string) => {
    const { invitedEmail, cancel, leave } = useOnlineStore.getState();
    if (page !== LOBBY && invitedEmail !== null) cancel();
    if (fightId === undefined || FIGHT_PAGES.includes(page)) return;
    leave();
    useOnlineStore.setState({ notice: null });
    useMatchStore.setState({ challenge: null, outcome: null });
  });
  useEffect(() => leaveBehind(pathname), [pathname]);

  return <InvitationDialog />;
}

/**
 * Asks the player whether to accept the oldest challenge. When their people are
 * too hungry or ill to fight, it leads to the planet instead.
 *
 * @returns The dialog.
 */
function InvitationDialog() {
  const invitation = useOnlineStore((state) => state.invitations[0]);
  const answer = useOnlineStore((state) => state.answer);
  const fightBlock = usePlayerStore(selectFightBlock);
  const navigate = useNavigate();
  const id = invitation?.id;

  useEffect(() => onMixerReady(() => void prepareEffects(["round-start"])), []);
  useEffect(() => {
    if (id !== undefined) playEffect("round-start");
  }, [id]);

  if (!invitation) return null;
  const { from } = invitation;
  const reply = (accepts: boolean) => void answer(invitation.id, accepts);
  return (
    <Dialog
      // A new one for each challenge, so that a late Enter cannot answer the next.
      key={invitation.id}
      open
      onClose={() => reply(false)}
      title={`${from.name ?? "Somebody"} challenges you!`}
      description={
        <span className="flex items-center gap-5">
          <HeroPortrait heroId={from.heroId} alt="" className="size-20" />
          <span>
            {HERO_SUMMARIES[from.heroId].name} of {from.planet}, level {from.level}.
            <br />
            {fightBlock === undefined ? "A friendly fight: nobody loses resources." : `${fightBlock}.`}
          </span>
        </span>
      }
      actions={[
        fightBlock === undefined
          ? { label: "Accept", onSelect: () => reply(true) }
          : {
              label: "Go to my planet",
              onSelect: () => {
                reply(false);
                void navigate("/planet");
              },
            },
        { label: "Decline", onSelect: () => reply(false) },
      ]}
    />
  );
}
