// Why: `@lingui/vite-plugin` compiles `.po` into modules at build time but ships no types.
declare module "*.po" {
  import type { Messages } from "@lingui/core";

  export const messages: Messages;
}
