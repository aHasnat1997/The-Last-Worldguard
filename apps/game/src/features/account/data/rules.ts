/** The rules of the server for names and passwords, so that the form can tell them in advance. */
export const LIMITS = { minName: 3, maxName: 20, minPassword: 8, maxPassword: 72 } as const;

/** The rule for a player's name. */
export const NAME_HINT = `${String(LIMITS.minName)} to ${String(LIMITS.maxName)} letters or numbers. Other players see it.`;

/** The rule for a new password. */
export const PASSWORD_HINT = `At least ${String(LIMITS.minPassword)} characters.`;
