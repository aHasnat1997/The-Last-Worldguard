import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

type ImportMetaEnvRecord = Record<string, string | boolean | undefined>;

export const env = createEnv({
  clientPrefix: "VITE_",
  client: {
    /**
     * Where the server is, or "/" when it has the same address as the game.
     * Without it the game runs alone, as a demo.
     */
    VITE_SERVER_URL: z.union([z.literal("/"), z.url()]).optional(),
  },
  runtimeEnv: (import.meta as ImportMeta & { env: ImportMetaEnvRecord }).env,
  emptyStringAsUndefined: true,
});
