import type { PostHog } from "posthog-js";

import { send } from "@/lib/api/client";

/** What the server tells everybody who opens the game. */
interface ServerConfig {
  /** Where events go, or null while no admin has connected PostHog. */
  analytics: {
    /** Names the project. It is public and can only send events. */
    key: string;
    /** The address that takes them. */
    host: string;
  } | null;
}

/** Everything the game reports. Views of pages are counted by themselves. */
type GameEvent = "account_created" | "battle_started" | "battle_finished" | "online_fight_started";

let client: PostHog | null = null;
let player: number | null = null;

/**
 * Starts PostHog if an admin has connected it. Its code is only loaded then.
 * It counts pages and the events of {@link track}. It never records the
 * screen, what somebody types, or their name and email.
 */
export async function startAnalytics(): Promise<void> {
  const { analytics } = await send<ServerConfig>("GET", "/api/config");
  if (!analytics || client) return;
  const { posthog } = await import("posthog-js");
  posthog.init(analytics.key, {
    api_host: analytics.host,
    capture_pageview: "history_change",
    capture_pageleave: true,
    autocapture: false,
    disable_session_recording: true,
    disable_surveys: true,
    // No cookies, and no code from another website.
    persistence: "localStorage",
    disable_external_dependency_loading: true,
    advanced_disable_flags: true,
    respect_dnt: true,
  });
  client = posthog;
  identifyPlayer(player);
}

/**
 * Connects the events with an account, by a number that means nothing outside of the game.
 *
 * @param id - Identifies the account, or null after signing out.
 */
export function identifyPlayer(id: number | null): void {
  const hasLeft = id === null && player !== null;
  player = id;
  if (id !== null) client?.identify(String(id));
  else if (hasLeft) client?.reset();
}

/**
 * Reports that something happened, or does nothing without PostHog.
 *
 * @param event - What happened.
 * @param details - More about it. Never anything personal.
 */
export function track(event: GameEvent, details?: Readonly<Record<string, string | number>>): void {
  client?.capture(event, details);
}
