import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Mock data is reachable only through lib/data (swapped for Supabase in Milestone 2).
  {
    files: ["**/*.{ts,tsx}"],
    ignores: ["lib/data/**", "lib/mock/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [{ group: ["@/lib/mock", "@/lib/mock/*", "**/lib/mock/*"], message: "Import from @/lib/data instead." }] },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "design/**"]),
]);

export default eslintConfig;
