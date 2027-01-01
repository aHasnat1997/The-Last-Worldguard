/** The longest file allowed, in lines. */
export const MAX_FILE_LINES = 500;

/** Rules for all TypeScript in the repo. Needs the typescript-eslint and jsdoc plugins. */
export const CODE_RULES = {
  "@typescript-eslint/ban-ts-comment": "error",
  "@typescript-eslint/no-confusing-void-expression": ["error", { ignoreArrowShorthand: true }],
  "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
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
};

/** Options that ask for a description of every member of an interface, exported or not. */
export const MEMBER_DOCS = {
  require: { FunctionDeclaration: false },
  contexts: ["TSInterfaceBody > TSPropertySignature", "TSInterfaceBody > TSMethodSignature"],
};
