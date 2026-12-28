const tests = "(?:^|/)tests/|[.](?:test|spec)[.]tsx?$";
const modules = "^libs/(?!infra/|ui/)";
const wiring = "^apps/server/src/composition/";

const npm = (...names) => {
  const list = names.join("|");
  return [`(?:^|/)node_modules/(?:${list})(?:/|$)`, `^(?:${list})(?:/|$)`];
};

/** @type {import("dependency-cruiser").IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "libs-never-import-apps",
      comment: "Apps decide how a process runs. Libraries must work without them.",
      severity: "error",
      from: { path: "^libs/" },
      to: { path: "^apps/" },
    },
    {
      name: "module-public-surface",
      comment: "Use a business module only through its index.ts.",
      severity: "error",
      from: { path: "^apps/", pathNot: tests },
      to: { path: `${modules}[^/]+/`, pathNot: "^libs/[^/]+/index[.]ts$" },
    },
    {
      name: "modules-stay-independent",
      comment:
        "A module never imports another. Declare the function you need and wire it in apps/server/src/composition/.",
      severity: "error",
      from: { path: `${modules}([^/]+)/`, pathNot: tests },
      to: { path: `${modules}[^/]+/`, pathNot: "^libs/$1/" },
    },
    {
      name: "slices-stay-independent",
      comment:
        "A slice never imports a sibling slice. Share a pure rule in a file at the module root.",
      severity: "error",
      from: { path: `${modules}([^/]+)/([^/]+)/`, pathNot: tests },
      to: { path: `${modules}[^/]+/[^/]+/`, pathNot: "^libs/$1/$2/" },
    },
    {
      name: "modules-declare-what-they-need",
      comment:
        "A slice declares a function type for the database or a provider. The composition passes the real one.",
      severity: "error",
      from: { path: modules, pathNot: tests },
      to: { path: ["^libs/infra/", ...npm("drizzle-orm", "postgres")] },
    },
    {
      name: "modules-know-no-framework",
      comment: "Business code does not know HTTP, RPC or the UI.",
      severity: "error",
      from: { path: modules, pathNot: tests },
      to: { path: npm("fastify", "@trpc", "react", "next") },
    },
    {
      name: "infra-knows-no-business",
      severity: "error",
      from: { path: "^libs/infra/", pathNot: tests },
      to: { path: modules },
    },
    {
      name: "ui-knows-no-business",
      comment: "Shared UI draws what it receives. Data and rules stay in the apps.",
      severity: "error",
      from: { path: "^libs/ui/" },
      to: { path: "^libs/(?!ui/)" },
    },
    {
      name: "backend-knows-no-ui",
      severity: "error",
      from: { path: "^(?:apps/server|libs/(?!ui/)[^/]+)/" },
      to: { path: "^libs/ui/" },
    },
    {
      name: "only-composition-wires",
      comment:
        "Routes receive ready use cases. Only composition/ knows the modules and the infrastructure.",
      severity: "error",
      from: { path: "^apps/server/src/", pathNot: [wiring, tests] },
      to: { path: "^libs/" },
    },
    {
      name: "container-stays-in-composition",
      comment:
        "Everything else receives its dependencies as arguments, never the container.",
      severity: "error",
      from: { path: "^(?:apps|libs)/", pathNot: wiring },
      to: { path: npm("inversify") },
    },
    {
      name: "apps-share-types-only",
      severity: "error",
      from: { path: "^apps/([^/]+)/" },
      to: { path: "^apps/", pathNot: "^apps/$1/", dependencyTypesNot: ["type-only"] },
    },
    {
      name: "only-the-router-type-is-shared",
      severity: "error",
      from: { path: "^apps/([^/]+)/" },
      to: { path: "^apps/", pathNot: ["^apps/$1/", "^apps/server/src/router[.]ts$"] },
    },
    {
      name: "only-src-api-knows-the-server",
      comment: "The rest of a frontend uses the client that src/api exports.",
      severity: "error",
      from: { path: "^apps/([^/]+)/", pathNot: "^apps/[^/]+/src/api/" },
      to: { path: "^apps/", pathNot: "^apps/$1/" },
    },
    {
      name: "frontends-use-no-server-code",
      comment: "A frontend reaches the backend through the API, never the database.",
      severity: "error",
      from: { path: "^apps/", pathNot: "^apps/server/" },
      to: { path: "^libs/(?!ui/)" },
    },
    {
      name: "vertical-public-surface",
      comment: "Use another folder of src/ only through its index.ts.",
      severity: "error",
      from: { path: "^apps/([^/]+)/src/([^/]+)", pathNot: tests },
      to: {
        path: "^apps/$1/src/(?!app/|routes/)[^/]+/",
        pathNot: ["^apps/$1/src/$2/", "^apps/$1/src/[^/]+/index[.]tsx?$"],
      },
    },
    {
      name: "no-cycles",
      severity: "error",
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    exclude: { path: "^apps/[^/]+/(?:dist|out|[.]next|[.]output)/|[.]gen[.]ts$" },
    tsConfig: { fileName: "tsconfig.json" },
    tsPreCompilationDeps: true,
    // Why: by default, dependency-cruiser does not resolve packages that use "exports".
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "node", "default", "types"],
    },
  },
};
