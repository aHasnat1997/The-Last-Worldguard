import { env } from "@The-Last-Worldguard/env/web";

/** "/" means the address of the page, so that one build works under every domain. */
const SERVER_URL = (
  env.VITE_SERVER_URL === "/" ? window.location.origin : env.VITE_SERVER_URL
).replace(/\/+$/, "");
/** Where players are connected with each other. */
export const SOCKET_URL = `${SERVER_URL.replace(/^http/, "ws")}/ws`;
/** A server that takes longer than this many milliseconds counts as unreachable. */
const PATIENCE = 15_000;
/** The same for the first tries of the first request. */
const RESUME_PATIENCE = [4000, 7000] as const;

/** The way a request is sent. */
export type Method = "GET" | "POST" | "PUT" | "PATCH";

/** The server refused a request. */
export class ApiError extends Error {
  /** Names the reason for the code of the game, such as "wrong_login". */
  readonly code: string;

  /**
   * Creates the error.
   *
   * @param code - Names the reason.
   * @param message - What to tell the player.
   */
  constructor(code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }
}

/** The answer to signing in. */
export interface SignIn {
  /** Opens everything that belongs to the account, for a few minutes. */
  token: string;
  /** Whose token it is. */
  account: {
    /** What they sign in with. */
    email: string;
  };
}

/**
 * Who is signed in. Only in memory, where a script from elsewhere cannot steal
 * it later. The browser keeps the real session in a cookie that no script can read.
 */
let access: { token: string; email: string } | null = null;
let renewing: Promise<void> | null = null;
let handleExpiry = (): void => undefined;
let handleBlock: (message: string) => void = () => undefined;

/**
 * Remembers who is signed in.
 *
 * @param signIn - The answer of the server, or null after signing out.
 */
export function setAccess(signIn: SignIn | null): void {
  access = signIn && { token: signIn.token, email: signIn.account.email };
}

/**
 * Sets what happens when the server ends the session, for example because the
 * password was changed on another device.
 *
 * @param handler - Called once per ended session.
 */
export function onExpiry(handler: () => void): void {
  handleExpiry = handler;
}

/**
 * Sets what happens when an admin has blocked the account.
 *
 * @param handler - Called with what to tell the player.
 */
export function onBlock(handler: (message: string) => void): void {
  handleBlock = handler;
}

/**
 * Reads why the server refused a request.
 *
 * @param response - The answer.
 * @returns The error to throw.
 */
async function readError(response: Response): Promise<ApiError> {
  const body = (await response.json().catch(() => null)) as {
    error?: { code?: string; message?: string };
  } | null;
  return new ApiError(
    body?.error?.code ?? "server",
    body?.error?.message ?? "The server has a problem. Try again later.",
  );
}

/**
 * Sends one request.
 *
 * @param method - The way to send it.
 * @param path - The address on the server.
 * @param body - What to send along.
 * @param patience - Milliseconds after which the server counts as unreachable.
 * @returns The answer, or undefined when it is empty.
 */
async function request(
  method: Method,
  path: string,
  body?: unknown,
  patience: number = PATIENCE,
): Promise<unknown> {
  const headers = new Headers();
  if (access) headers.set("Authorization", `Bearer ${access.token}`);
  if (body !== undefined) headers.set("Content-Type", "application/json");

  const response = await fetch(`${SERVER_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? null : JSON.stringify(body),
    credentials: "include",
    signal: AbortSignal.timeout(patience),
  });
  if (!response.ok) {
    const error = await readError(response);
    // Any request can be the first to find out.
    if (error.code === "blocked") handleBlock(error.message);
    throw error;
  }
  const text = await response.text();
  return text === "" ? undefined : JSON.parse(text);
}

/**
 * Continues the session this browser had. It is the first request of every
 * visit, so it does not wait long for a connection that hangs, and asks again
 * by itself. Asking twice changes nothing on the server.
 *
 * @returns The answer. The caller says what it looks like.
 * @throws {ApiError} When nobody is signed in. Any other error means that the server did not answer.
 */
export async function resumeSession<T>(): Promise<T> {
  for (const patience of RESUME_PATIENCE) {
    try {
      return (await request("POST", "/api/auth/refresh", undefined, patience)) as T;
    } catch (error) {
      if (error instanceof ApiError) throw error;
    }
  }
  return (await request("POST", "/api/auth/refresh")) as T;
}

/** Gets a new token with the session cookie. */
async function renew(): Promise<void> {
  const email = access?.email;
  try {
    const signIn = (await request("POST", "/api/auth/refresh")) as SignIn;
    // Somebody else signed in in another tab. This one must not write into their account.
    if (signIn.account.email !== email) throw new ApiError("no_session", "Please sign in.");
    setAccess(signIn);
  } catch (error) {
    if (error instanceof ApiError && error.code === "no_session") {
      setAccess(null);
      handleExpiry();
    }
    throw error;
  }
}

/**
 * Gets a new token, because the old one has run out. Several requests can find
 * that out together, but one new token is enough for all.
 *
 * @returns Settles when there is one.
 */
export function renewToken(): Promise<void> {
  renewing ??= renew().finally(() => {
    renewing = null;
  });
  return renewing;
}

/**
 * Tells the token for connections that cannot use {@link send}.
 *
 * @returns The token, or null while nobody is signed in.
 */
export function getToken(): string | null {
  return access?.token ?? null;
}

/**
 * Sends a request to the server. Gets a new token when the old one has run out.
 *
 * @param method - The way to send it.
 * @param path - The address on the server, such as "/api/player".
 * @param body - What to send along.
 * @returns The answer. The caller says what it looks like.
 * @throws {ApiError} When the server refuses. Any other error means that it did not answer.
 */
export async function send<T>(method: Method, path: string, body?: unknown): Promise<T> {
  try {
    return (await request(method, path, body)) as T;
  } catch (error) {
    if (!access || !(error instanceof ApiError) || error.code !== "unauthorized") throw error;
  }
  await renewToken();
  return (await request(method, path, body)) as T;
}
