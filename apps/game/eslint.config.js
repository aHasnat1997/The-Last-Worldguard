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

const featureInternals = {
  group: ["@/features/*/**"],
  message: "Import a feature through its index.ts, never from inside it.",
};
const otherFeatures = {
  group: ["@/features/**", "../../*"],
  message: "A feature may only import its own files (relative) and shared folders (@/...).",
};
const anyFeature = {
  group: ["@/features/**"],
  message: "Shared folders must not depend on features.",
};

export default defineConfig(
  globalIgnores(["dist", "dev-dist", "coverage"]),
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
    rules: {
      ...CODE_RULES,
      "no-restricted-imports": ["error", { patterns: [featureInternals] }],
    },
  },
  {
    // Every member of an interface needs its own description, exported or not.
    files: ["src/**/*.{ts,tsx}"],
    ignores: TEST_FILES,
    plugins: { props: { rules: { "require-jsdoc": jsdoc.rules["require-jsdoc"] } } },
    rules: { "props/require-jsdoc": ["error", MEMBER_DOCS] },
  },
  {
    files: ["src/components/**/*.tsx", "src/hooks/**/*.ts"],
    ignores: TEST_FILES,
    rules: {
      "jsdoc/require-example": [
        "error",
        { contexts: ["ExportNamedDeclaration > FunctionDeclaration"] },
      ],
    },
  },
  {
    files: ["src/{components,hooks,lib,stores,types}/**/*.{ts,tsx}"],
    rules: { "no-restricted-imports": ["error", { patterns: [anyFeature] }] },
  },
  {
    files: ["src/features/**/*.{ts,tsx}"],
    rules: { "no-restricted-imports": ["error", { patterns: [otherFeatures] }] },
  },
  {
    files: ["src/features/*/index.ts"],
    rules: {
      // The typed preset calls @module redundant, but every feature must have one.
      "jsdoc/check-tag-names": ["error", { typed: false }],
      "jsdoc/require-file-overview": [
        "error",
        { tags: { module: { initialCommentsOnly: true, mustExist: true, preventDuplicates: true } } },
      ],
    },
  },
  {
    files: TEST_FILES,
    rules: { "jsdoc/require-jsdoc": "off" },
  },
);
