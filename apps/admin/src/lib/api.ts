import { env } from "@The-Last-Worldguard/env/web";

/** "/" means the address of the page. */
const SERVER_URL = (env.VITE_SERVER_URL === "/" ? window.location.origin : env.VITE_SERVER_URL).replace(
  /\/+$/,
  "",
);
/** Milliseconds to wait. PostHog can take a while to count. */
const PATIENCE = 90_000;

/** The server refused a request. */
export class ApiError extends Error {
  /** Names the reason for the code, such as "wrong_login". */
  readonly code: string;

  /**
   * Creates the error.
   *
   * @param code - Names the reason.
   * @param message - What to tell the admin.
   */
  constructor(code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }
}

/** Who is signed in. */
export interface Admin {
  /** What they sign in with. */
  email: string;
  /** Whether nothing else works until they choose their own password. */
  mustChangePassword: boolean;
}

/** The answer to signing in. */
interface SignIn {
  /** Opens the dashboard for a few minutes. */
  token: string;
  /** Whose token it is. */
  admin: Admin;
}

/** Only in memory. The browser keeps the session in a cookie that no script can read. */
let token: string | null = null;
let renewing: Promise<Admin> | null = null;
let handleEnd = (): void => undefined;

/**
 * Sets what happens when the server ends the session.
 *
 * @param handler - Called when the admin has to sign in again.
 */
export function onSessionEnd(handler: () => void): void {
  handleEnd = handler;
}

/**
 * Sends one request.
 *
 * @param method - The way to send it.
 * @param path - The address after "/api/admin".
 * @param body - What to send along.
 * @returns The answer, or undefined when it is empty.
 */
async function request(method: string, path: string, body?: unknown): Promise<unknown> {
  const headers = new Headers();
  if (token !== null) headers.set("Authorization", `Bearer ${token}`);
  if (body !== undefined) headers.set("Content-Type", "application/json");
  const response = await fetch(`${SERVER_URL}/api/admin${path}`, {
    method,
    headers,
    body: body === undefined ? null : JSON.stringify(body),
    credentials: "include",
    signal: AbortSignal.timeout(PATIENCE),
  });
  const text = await response.text();
  if (response.ok) return text === "" ? undefined : JSON.parse(text);
  let failure: { error?: { code?: string; message?: string } } = {};
  try {
    failure = JSON.parse(text) as typeof failure;
  } catch {
    // Something in front of the server has answered instead.
  }
  throw new ApiError(
    failure.error?.code ?? "server",
    failure.error?.message ?? "The server does not answer. Try again later.",
  );
}

/**
 * Remembers the token of an answer.
 *
 * @param answer - The answer to signing in.
 * @returns Who signed in.
 */
function enter(answer: unknown): Admin {
  const { token: next, admin } = answer as SignIn;
  token = next;
  return admin;
}

/**
 * Continues the session of this browser. Several requests can need that at
 * once, but one new token is enough for all.
 *
 * @returns Who is signed in.
 * @throws {ApiError} With the code "no_session" when nobody is.
 */
export function renewSession(): Promise<Admin> {
  renewing ??= request("POST", "/auth/refresh")
    .then(enter)
    .finally(() => {
      renewing = null;
    });
  return renewing;
}

/**
 * Signs in.
 *
 * @param email - The address of the admin.
 * @param password - Their password.
 * @returns Who signed in.
 */
export async function signIn(email: string, password: string): Promise<Admin> {
  return enter(await request("POST", "/auth/login", { email, password }));
}

/** Signs out on this device. */
export async function signOut(): Promise<void> {
  await request("POST", "/auth/logout");
  token = null;
}

/**
 * Changes the password and signs out every other device.
 *
 * @param current - The old password.
 * @param next - The new one.
 * @returns The same admin.
 */
export async function changePassword(current: string, next: string): Promise<Admin> {
  return enter(await send("PUT", "/password", { current, next }));
}

/**
 * Sends a request and gets a new token when the old one has run out.
 *
 * @param method - The way to send it.
 * @param path - The address after "/api/admin", such as "/players".
 * @param body - What to send along.
 * @returns The answer. The caller says what it looks like.
 * @throws {ApiError} When the server refuses.
 */
export async function send<T>(method: "GET" | "POST" | "PUT", path: string, body?: unknown): Promise<T> {
  try {
    return (await request(method, path, body)) as T;
  } catch (error) {
    if (!(error instanceof ApiError) || error.code !== "unauthorized") throw error;
  }
  try {
    await renewSession();
  } catch (error) {
    if (error instanceof ApiError && error.code === "no_session") {
      token = null;
      handleEnd();
    }
    throw error;
  }
  return (await request(method, path, body)) as T;
}

/**
 * Explains an error to the admin.
 *
 * @param error - Anything that was thrown.
 * @returns A sentence to show.
 */
export function explain(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "The server does not answer. Check your connection and try again.";
}
