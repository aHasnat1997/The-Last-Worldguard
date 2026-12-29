import jsdoc from "eslint-plugin-jsdoc";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

const MAX_FILE_LINES = 500;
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
      "@typescript-eslint/ban-ts-comment": "error",
      "@typescript-eslint/no-confusing-void-expression": ["error", { ignoreArrowShorthand: true }],
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
      "no-restricted-imports": ["error", { patterns: [featureInternals] }],
      "jsdoc/require-jsdoc": [
        "error",
        {
          publicOnly: true,
          require: { ArrowFunctionExpression: true, ClassDeclaration: true, FunctionDeclaration: true },
          contexts: [
            "TSInterfaceDeclaration",
            "TSTypeAliasDeclaration",
            "ExportNamedDeclaration > VariableDeclaration",
          ],
        },
      ],
      "jsdoc/require-description": "error",
      "jsdoc/require-param-description": "error",
      "jsdoc/require-returns-description": "error",
      // Destructured props are documented once, on their interface.
      "jsdoc/require-param": ["error", { checkDestructured: false }],
      "jsdoc/check-param-names": ["error", { checkDestructured: false }],
      "jsdoc/tag-lines": ["error", "any", { startLines: 1 }],
    },
  },
  {
    // Every member of an interface needs its own description, exported or not.
    files: ["src/**/*.{ts,tsx}"],
    ignores: TEST_FILES,
    plugins: { props: { rules: { "require-jsdoc": jsdoc.rules["require-jsdoc"] } } },
    rules: {
      "props/require-jsdoc": [
        "error",
        {
          require: { FunctionDeclaration: false },
          contexts: ["TSInterfaceBody > TSPropertySignature", "TSInterfaceBody > TSMethodSignature"],
        },
      ],
    },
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
