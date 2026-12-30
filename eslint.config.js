import graphqlAnalyzer from "@graphql-analyzer/eslint-plugin";
import tseslint from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";

/** @type {import('eslint').Linter.Config[]} */
const config = [
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/build/**",
      "**/.next/**",
      "**/__generated__/**",
      "**/generated/**",
      "**/prisma/migrations/**",
      "**/next-env.d.ts",
      "**/.svelte-kit/**",
      "**/.astro/**",
      // Intentional-error fixtures are checked via `graphql validate`, not ESLint.
      // They contain deliberately broken GraphQL that would cause false positives.
      "fixtures/**",
    ],
  },

  {
    files: ["**/*.ts", "**/*.tsx"],
    plugins: {
      "@typescript-eslint": tseslint,
    },
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
      },
    },
    rules: {
      ...tseslint.configs.recommended.rules,
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },

  {
    files: ["**/*.graphql"],
    plugins: {
      "@graphql-analyzer": graphqlAnalyzer,
    },
    languageOptions: {
      parser: graphqlAnalyzer.parser,
    },
    rules: {
      ...graphqlAnalyzer.configs["flat/operations-recommended"].rules,
      ...graphqlAnalyzer.configs["flat/schema-recommended"].rules,
      // The PokéForge schema is intentionally idiomatic-but-not-pristine.
      // `require-description` and `strict-id-in-types` are demonstrated in the
      // dedicated lint-examples workspace (added in plan 04). Keeping them off
      // here lets the primary app schema feel like a real-world codebase.
      "@graphql-analyzer/require-description": "off",
      "@graphql-analyzer/strict-id-in-types": "off",
      // `TypeEffectiveness` legitimately describes type matchups; the prefix
      // is meaningful, not a Type/TypeWrapper anti-pattern.
      "@graphql-analyzer/naming-convention": "off",
      // The Move interface implementations (PhysicalMove/SpecialMove/StatusMove)
      // are reachable via interface dispatch (`Move` is selected in queries
      // and resolved to its concrete subtype). The linter doesn't currently
      // model interface reachability.
      "@graphql-analyzer/no-unreachable-types": "off",
      // Pokemon.captureRate is intentionally selected by `PokemonDetail` as a
      // demonstration that the analyzer surfaces deprecations. Surface it as
      // a warning (informative) rather than an error (CI-blocking).
      "@graphql-analyzer/no-deprecated": "warn",
    },
  },

  // Fragment files — both real .graphql siblings and virtual .graphql
  // extracted from .ts gql templates by the processor. Spreads happen in
  // operation files of different formats; linter can't resolve cross-file.
  {
    files: ["**/graphql/fragments/*.graphql", "**/graphql/fragments/*.ts/*.graphql"],
    rules: {
      "@graphql-analyzer/no-unused-fragments": "off",
      // require-selections cannot resolve fragment spreads across files
      "@graphql-analyzer/require-selections": "off",
    },
  },

  // Standalone .graphql operation files reference fragments defined in .ts
  // files. The linter cannot resolve cross-format fragment definitions, so
  // require-selections produces false positives when id is provided by a
  // fragment spread whose definition lives in a TS gql template.
  {
    files: ["**/graphql/operations/**/*.graphql"],
    rules: {
      "@graphql-analyzer/require-selections": "off",
    },
  },

  // GraphQL rules run on the processor's virtual .graphql files above.
  // Applying the preset to the host too reports each finding twice.
  {
    files: ["**/*.{ts,tsx,js,jsx,mjs,cjs}"],
    processor: graphqlAnalyzer.processor,
  },

  // Relay names fragments after their component and prop (e.g. PokemonCard_pokemon).
  {
    files: ["examples/relay-app/src/**/*.{ts,tsx}/*.graphql"],
    rules: {
      "@graphql-analyzer/naming-convention": "off",
    },
  },

  // multi-project/shop deliberately selects the deprecated `cost` field to
  // demonstrate that the per-project .graphqlrc.yaml can silence the rule.
  // ESLint runs against the root config (which re-enables no-deprecated), so
  // we suppress it here at the file level to avoid a false-positive CI error.
  {
    files: ["examples/multi-project/src/shop/**/*.{ts,tsx}/*.graphql"],
    rules: {
      "@graphql-analyzer/no-deprecated": "off",
    },
  },
];

export default config;
