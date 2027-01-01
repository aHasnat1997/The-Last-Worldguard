import {
  CODE_RULES,
  MAX_FILE_LINES,
  MEMBER_DOCS,
} from "@The-Last-Worldguard/config/eslint-rules.js";
import jsdoc from "eslint-plugin-jsdoc";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  { linterOptions: { reportUnusedDisableDirectives: "error" } },
  {
    files: ["**/*.ts"],
    extends: [
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      jsdoc.configs["flat/recommended-typescript-error"],
    ],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: { props: { rules: { "require-jsdoc": jsdoc.rules["require-jsdoc"] } } },
    rules: {
      ...CODE_RULES,
      "max-lines": ["error", MAX_FILE_LINES],
      "props/require-jsdoc": ["error", MEMBER_DOCS],
    },
  },
  {
    files: ["src/index.ts", "src/lore/index.ts"],
    // The typed preset calls @module redundant, but every public entry has one.
    rules: { "jsdoc/check-tag-names": ["error", { typed: false }] },
  },
  {
    files: ["src/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["phaser", "react", "react-*", "**/apps/**", "@/*"],
              message: "This package only has data, types and pictures. The game imports it, never the reverse.",
            },
          ],
        },
      ],
    },
  },
);
