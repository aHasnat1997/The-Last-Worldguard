import {
  CODE_RULES,
  MAX_FILE_LINES,
  MEMBER_DOCS,
} from "@The-Last-Worldguard/config/eslint-rules.js";
import jsdoc from "eslint-plugin-jsdoc";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

const TEST_FILES = ["src/**/*.test.ts"];

// `astro check` checks the .astro files.
export default defineConfig(
  globalIgnores(["dist", ".astro"]),
  { linterOptions: { reportUnusedDisableDirectives: "error" } },
  {
    files: ["**/*.{js,ts}"],
    rules: { "max-lines": ["error", MAX_FILE_LINES] },
  },
  {
    files: ["src/**/*.ts"],
    extends: [
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      jsdoc.configs["flat/recommended-typescript-error"],
    ],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: CODE_RULES,
  },
  {
    files: ["src/**/*.ts"],
    ignores: TEST_FILES,
    plugins: { props: { rules: { "require-jsdoc": jsdoc.rules["require-jsdoc"] } } },
    rules: { "props/require-jsdoc": ["error", MEMBER_DOCS] },
  },
  {
    files: TEST_FILES,
    rules: { "jsdoc/require-jsdoc": "off" },
  },
);
