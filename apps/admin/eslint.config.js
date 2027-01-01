import {
  CODE_RULES,
  MAX_FILE_LINES,
  MEMBER_DOCS,
} from "@The-Last-Worldguard/config/eslint-rules.js";
import jsdoc from "eslint-plugin-jsdoc";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

const TEST_FILES = ["src/**/*.test.{ts,tsx}", "src/test/**"];

export default defineConfig(
  // The components of shadcn come from its command line and keep its style.
  globalIgnores(["dist", "coverage", "src/components/ui", "src/hooks/use-mobile.ts"]),
  { linterOptions: { reportUnusedDisableDirectives: "error" } },
  {
    files: ["**/*.{js,ts,tsx}"],
    rules: { "max-lines": ["error", MAX_FILE_LINES] },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    extends: [
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      reactHooks.configs.flat.recommended,
      jsdoc.configs["flat/recommended-typescript-error"],
    ],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: CODE_RULES,
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: TEST_FILES,
    plugins: { props: { rules: { "require-jsdoc": jsdoc.rules["require-jsdoc"] } } },
    rules: { "props/require-jsdoc": ["error", MEMBER_DOCS] },
  },
  {
    files: ["src/{components,lib}/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [{ group: ["@/features/**"], message: "Shared folders must not depend on features." }] },
      ],
    },
  },
  {
    files: TEST_FILES,
    rules: { "jsdoc/require-jsdoc": "off" },
  },
);
