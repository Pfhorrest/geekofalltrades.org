import js from "@eslint/js";
import globals from "globals";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig({
  files: ["_site/**/__scripts/**/*.ts"],
  extends: [
    js.configs.recommended,
    tseslint.configs.recommended,
  ],
  languageOptions: {
    globals: globals.browser,
  },
});