import { bijoya } from "./characters/bijoya";
import { dipti } from "./characters/dipti";
import { himani } from "./characters/himani";
import { jyoti } from "./characters/jyoti";
import { ronjoy } from "./characters/ronjoy";
import { surjo } from "./characters/surjo";
import type { CharacterDefinition } from "./types";

/** Every character. A new one needs a folder and one line here. */
export const CHARACTERS = { ronjoy, surjo, bijoya, dipti, jyoti, himani } as const satisfies {
  readonly [Id in string]: CharacterDefinition<Id>;
};

/** Identifies a character. */
export type CharacterId = keyof typeof CHARACTERS;

/**
 * Finds a character.
 *
 * @param id - The character's id.
 * @returns The character, or undefined while a hero has not moved into this package yet.
 */
export function findCharacter(id: string): CharacterDefinition | undefined {
  return Object.values(CHARACTERS).find((character) => character.id === id);
}
