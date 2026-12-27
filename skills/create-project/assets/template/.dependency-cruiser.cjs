const tests = "(?:^|/)tests/|[.](?:test|spec)[.]tsx?$";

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
      from: { path: "^(?:apps|libs)/", pathNot: ["^libs/modules/", tests] },
      to: { path: "^libs/modules/[^/]+/", pathNot: "^libs/modules/[^/]+/index[.]ts$" },
    },
    {
      name: "modules-stay-independent",
      comment:
        "A module never imports another. Declare the function you need and wire it in apps/api/src/composition.ts.",
      severity: "error",
      from: { path: "^libs/modules/([^/]+)/", pathNot: tests },
      to: { path: "^libs/modules/", pathNot: "^libs/modules/$1/" },
    },
    {
      name: "slices-stay-independent",
      comment:
        "A slice never imports a sibling slice. Share a pure rule in a file at the module root.",
      severity: "error",
      from: { path: "^libs/modules/([^/]+)/([^/]+)/", pathNot: tests },
      to: { path: "^libs/modules/[^/]+/[^/]+/", pathNot: "^libs/modules/$1/$2/" },
    },
    {
      name: "modules-know-no-framework",
      comment: "Business code does not know HTTP, RPC or the UI.",
      severity: "error",
      from: { path: "^libs/modules/", pathNot: tests },
      to: { path: npm("fastify", "@trpc", "react", "next") },
    },
    {
      name: "infra-knows-no-business",
      severity: "error",
      from: { path: "^libs/infra/", pathNot: tests },
      to: { path: "^libs/modules/" },
    },
    {
      name: "ui-knows-no-business",
      comment: "Shared UI draws what it receives. Data and rules stay in the features.",
      severity: "error",
      from: { path: "^libs/ui/" },
      to: { path: "^libs/(?:modules|infra)/" },
    },
    {
      name: "backend-knows-no-ui",
      severity: "error",
      from: { path: "^(?:apps/api|libs/(?:modules|infra))/" },
      to: { path: "^libs/ui/" },
    },
    {
      name: "only-composition-wires",
      comment:
        "Transport receives ready use cases. Only composition.ts knows the modules and the database.",
      severity: "error",
      from: {
        path: "^apps/api/src/",
        pathNot: ["^apps/api/src/composition[.]ts$", tests],
      },
      to: { path: "^libs/(?:modules|infra)/" },
    },
    {
      name: "container-stays-in-composition",
      comment:
        "Everything else receives its dependencies as arguments, never the container.",
      severity: "error",
      from: { path: "^(?:apps|libs)/", pathNot: "^apps/api/src/composition[.]ts$" },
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
      to: { path: "^apps/", pathNot: ["^apps/$1/", "^apps/api/src/router[.]ts$"] },
    },
    {
      name: "frontends-use-no-server-code",
      comment: "A frontend reaches the backend through the API, never the database.",
      severity: "error",
      from: { path: "^apps/", pathNot: "^apps/api/" },
      to: { path: "^libs/(?:modules|infra)/" },
    },
    {
      name: "feature-public-surface",
      comment: "Routes and pages use a feature only through its index.ts.",
      severity: "error",
      from: { path: "^apps/[^/]+/src/", pathNot: ["^apps/[^/]+/src/features/", tests] },
      to: {
        path: "^apps/[^/]+/src/features/[^/]+/",
        pathNot: "^apps/[^/]+/src/features/[^/]+/index[.]ts$",
      },
    },
    {
      name: "features-use-public-surfaces",
      comment: "A feature uses another only through its index.ts.",
      severity: "error",
      from: { path: "^apps/([^/]+)/src/features/([^/]+)/", pathNot: tests },
      to: {
        path: "^apps/[^/]+/src/features/[^/]+/",
        pathNot: [
          "^apps/$1/src/features/$2/",
          "^apps/[^/]+/src/features/[^/]+/index[.]ts$",
        ],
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
    exclude: { path: "^apps/[^/]+/(?:dist|[.]next)/" },
    tsConfig: { fileName: "tsconfig.json" },
    tsPreCompilationDeps: true,
    // Why: by default, dependency-cruiser does not resolve packages that use "exports".
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "node", "default", "types"],
    },
  },
};
