const { readdirSync } = require("node:fs");
const path = require("node:path");

const testPath = "(?:^|/)(?:tests|e2e)/|[.](?:test|spec)[.](?:[cm]?[jt]sx?)$";

// Why: a hand-written list leaves a module added after it outside every rule below.
const sharedLibraries = new Set(["infra", "ui", "fixtures", "test-utils"]);
const businessModules = readdirSync(path.join(__dirname, "libs"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !sharedLibraries.has(entry.name))
  .map((entry) => entry.name)
  .join("|");

const productionSource = `^(?:apps/(?:server|web)/src|libs/(?:${businessModules}|infra|ui/src))/`;

// Why: the folders of apps/web/src that other folders may reach only through index.ts. Add each new one here.
const webIndexOnlyVerticals = "api|query|tasks";

function externalPackage(name) {
  return `(?:^${name}(?:/|$)|(?:^|/)node_modules/${name}(?:/|$))`;
}

function externalScope(scope) {
  return `(?:^${scope}/|(?:^|/)node_modules/${scope}/)`;
}

/** @type {import("dependency-cruiser").IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "no-libs-to-apps",
      comment:
        "A library is imported and an app is deployed: dependencies point from apps to libraries, never back.",
      severity: "error",
      from: {
        path: `^libs/(?:${businessModules}|infra|ui/src)/`,
        pathNot: testPath,
      },
      to: { path: "^apps/(?:server|web)/" },
    },
    {
      name: "no-fastify-outside-server",
      comment:
        "The HTTP framework, the RPC layer and the container are transport and wiring. They stay in the app, so a business module or an infra library runs without them.",
      severity: "error",
      from: {
        path: `^libs/(?:${businessModules}|infra)/`,
        pathNot: testPath,
      },
      to: {
        path: [
          externalPackage("fastify"),
          externalScope("@fastify"),
          externalScope("@trpc"),
          externalPackage("inversify"),
        ],
      },
    },
    {
      name: "no-infra-to-modules",
      comment:
        "Infra owns a technical mechanism and knows no business vocabulary. A module depends on infra, never the reverse.",
      severity: "error",
      from: { path: "^libs/infra/", pathNot: testPath },
      to: { path: `^libs/(?:${businessModules})/` },
    },
    {
      name: "routes-no-direct-infra",
      comment:
        "A route is transport wiring, not a data client. Persistence belongs to the business-module slice the route invokes (or to the composition root, src/composition/, for wiring). Intended flow: route -> module slice -> infra, never route -> infra directly.",
      severity: "error",
      from: { path: "^apps/server/src/routes/", pathNot: testPath },
      to: { path: "^libs/infra/" },
    },
    {
      name: "routes-no-module-internals",
      comment:
        "A route may only import a business module's index.ts, never a slice file inside it — same rule as routes-no-direct-infra, for the flat libs/<module> libraries.",
      severity: "error",
      from: { path: "^apps/server/src/routes/", pathNot: testPath },
      to: {
        path: `^libs/(?:${businessModules})/[^/]`,
        pathNot: `^libs/(?:${businessModules})/index[.]ts$`,
      },
    },
    {
      name: "composition-no-module-internals",
      comment:
        "The composition root builds adapters from index.ts + infra; it does not get a deeper exemption into module internals, because every cross-slice/cross-module need is satisfiable through index.ts by design.",
      severity: "error",
      from: { path: "^apps/server/src/composition/", pathNot: testPath },
      to: {
        path: `^libs/(?:${businessModules})/[^/]`,
        pathNot: `^libs/(?:${businessModules})/index[.]ts$`,
      },
    },
    {
      name: "no-cross-app-runtime-imports",
      comment:
        "Apps are deployed apart. One never runs another's code.",
      severity: "error",
      from: { path: "^apps/([^/]+)/" },
      to: {
        path: "^apps/",
        pathNot: "^apps/$1/",
        dependencyTypesNot: ["type-only"],
      },
    },
    {
      name: "no-cross-app-type-imports",
      comment:
        "The only type an app takes from another is the API contract, and only the frontend's API client file takes it.",
      severity: "error",
      from: {
        path: "^apps/([^/]+)/",
        pathNot: "^apps/web/src/api/index[.]ts$",
      },
      to: {
        path: "^apps/",
        pathNot: "^apps/$1/",
        dependencyTypes: ["type-only"],
      },
    },
    {
      name: "web-uses-only-server-api-contract",
      comment:
        "The frontend's API client imports one thing from the server: the type of the API contract, exported by server.ts.",
      severity: "error",
      from: { path: "^apps/web/src/api/index[.]ts$" },
      to: {
        path: "^apps/(?!web/)",
        pathNot: "^apps/server/src/server[.]ts$",
        dependencyTypes: ["type-only"],
      },
    },
    {
      name: "no-cross-module-deep-imports",
      comment:
        "Module A must never deep-import module B's internals — only B's index.ts. No composition-root exemption: every wiring need is satisfiable through index.ts.",
      severity: "error",
      from: { path: `^libs/(${businessModules})/`, pathNot: testPath },
      to: {
        path: `^libs/(?:${businessModules})/[^/]`,
        pathNot: [`^libs/$1/`, `^libs/(?:${businessModules})/index[.]ts$`],
      },
    },
    {
      name: "no-intra-module-slice-imports",
      comment:
        "A slice never imports a sibling slice's handler, same module or not — that's what a declared dependency + the composition root are for. Module-level pure-policy files live at the module root (e.g. libs/tasks/title-limit.ts), one path segment up from any slice folder, so this pattern alone tells them apart from a slice's own files.",
      severity: "error",
      from: {
        path: `^libs/(${businessModules})/([^/]+)/`,
        pathNot: testPath,
      },
      to: {
        path: `^libs/(?:${businessModules})/[^/]+/`,
        pathNot: `^libs/$1/$2/`,
      },
    },
    {
      name: "area-contracts-stay-react-free",
      comment:
        "A .ts module inside a domain is domain logic — a query, a store, a policy — and stays runnable without React; only a use-*.ts hook file reaches for it. A type-only import compiles away and does not count. The screens are .tsx, which this rule leaves alone.",
      severity: "error",
      from: {
        path: "^apps/web/src/[^/]+/[^/]+[.]ts$",
        pathNot: [
          "^apps/web/src/(?:api|i18n|routes|test)/",
          "(?:^|/)use-[^/]+[.]ts$",
          testPath,
        ],
      },
      to: {
        path: [externalPackage("react"), externalPackage("react-dom")],
        dependencyTypesNot: ["type-only"],
      },
    },
    {
      name: "web-vertical-index-only",
      comment:
        "A file outside a vertical may only reach it through its index.ts — same shape as no-cross-module-deep-imports on the backend.",
      severity: "error",
      from: {
        path: "^apps/web/src/",
        pathNot: [`^apps/web/src/(?:${webIndexOnlyVerticals})/`, testPath],
      },
      to: {
        path: `^apps/web/src/(?:${webIndexOnlyVerticals})/[^/]`,
        pathNot: `^apps/web/src/(?:${webIndexOnlyVerticals})/index[.]ts$`,
      },
    },
    {
      name: "web-vertical-no-cross-deep-imports",
      comment:
        "Same rule as web-vertical-index-only, for one of these verticals reaching a sibling's internals directly instead of through its index.ts.",
      severity: "error",
      from: {
        path: `^apps/web/src/(${webIndexOnlyVerticals})/`,
        pathNot: testPath,
      },
      to: {
        path: `^apps/web/src/(?:${webIndexOnlyVerticals})/[^/]`,
        pathNot: [
          `^apps/web/src/$1/`,
          `^apps/web/src/(?:${webIndexOnlyVerticals})/index[.]ts$`,
        ],
      },
    },
    {
      name: "web-facade-only-for-third-party-clients",
      comment:
        "zod, @trpc/* and @tanstack/react-query are each wrapped once in apps/web/src/libs/* so a version bump or provider swap touches one file; every other file imports the wrapper, never the package directly.",
      severity: "error",
      from: { path: "^apps/web/src/", pathNot: ["^apps/web/src/libs/", testPath] },
      to: {
        path: [
          externalPackage("zod"),
          externalScope("@trpc"),
          externalPackage("@tanstack/react-query"),
        ],
      },
    },
    {
      name: "no-circular-dependencies",
      comment:
        "A cycle between production files makes load order decide behaviour. Type-only cycles compile away and do not count.",
      severity: "error",
      from: { path: productionSource, pathNot: testPath },
      to: {
        circular: true,
        dependencyTypesNot: ["type-only"],
        viaOnly: { dependencyTypesNot: ["type-only"] },
      },
    },
  ],
  options: {
    doNotFollow: { path: "^node_modules" },
    exclude: {
      path: "(?:^|/)(?:dist|out|coverage|[.]next)(?:/|$)",
    },
    tsConfig: { fileName: "tsconfig.json" },
    tsPreCompilationDeps: true,
  },
};
