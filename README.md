# muttiway

An opinionated engineering toolkit for AI coding agents.

It has two parts, and each does what it is good at:

- **Skills** carry the judgement: where code belongs, what may depend on what, and how the parts of a system meet. An agent applies them to requirements, design and features.
- **Starters and a generator** carry everything that is predictable: scaffolding, configuration, installation and validation. A script does that, the same way every time.

The skills follow the [Agent Skills](https://agentskills.io) format. They say where, when and under which conventions to use a library. How to use it stays with the library's official skill and documentation, which each skill points to. A project created here does not depend on this repository.

## Install

Once per computer.

**Claude Code**

```sh
claude plugin marketplace add yurimutti/muttiway
claude plugin install muttiway@muttiway
```

**Codex**

```sh
codex plugin marketplace add yurimutti/muttiway
codex plugin add muttiway@muttiway
```

**Any other tool**

```sh
npx skills add yurimutti/muttiway --skill '*' -g
```

Then open a new session and ask for what you want:

> Create a project for support tickets, with a Next.js frontend.

In Claude Code you can also call a skill by name, such as `/muttiway:create-project`. Without installing, tell the agent to read `AGENTS.md` in this folder.

### Update

| Tool | Command |
| --- | --- |
| Claude Code | `claude plugin marketplace update muttiway && claude plugin update muttiway@muttiway` |
| Codex | `codex plugin marketplace upgrade muttiway` |
| Any other | `npx skills update -g` |

## Skills

Each skill has one responsibility and works when installed alone. `SKILL.md` holds the conventions, which do not depend on a technology. `references/` says where each convention lives in a supported technology, and names its official guidance.

| Kind | Skills | Answer |
| --- | --- | --- |
| Principles | `engineering-principles` | What holds in any stack? |
| Architecture | `monorepo`, `backend-architecture`, `frontend-architecture`, `code-quality`, `project-docs`, `open-source-repository` | Where does this belong, and what may it depend on? |
| Procedures | `create-project`, `add-feature` | Which steps, in which order, and when is it finished? |

## Create a project

```sh
npx --yes github:yurimutti/muttiway#v0.1.0 my-project --frontend nextjs --backend fastify --database postgres-drizzle
```

It needs Node 24, pnpm and git. From a checkout of this repository, `node dist/create.js` takes the same arguments.

A project is composed from the parts it needs:

| Project | Options |
| --- | --- |
| Frontend only | `--frontend <vite\|nextjs\|tanstack-start>` |
| API only | `--backend fastify` |
| API with a database | `--backend fastify --database postgres-drizzle` |
| Full-stack | `--frontend <name> --backend fastify --database postgres-drizzle` |

| Option | Adds |
| --- | --- |
| `--name <name>` | The package scope, database name and environment prefix. The default is the folder's name. |
| `--open-source --license <SPDX id> --owner <owner>` | The files a public repository needs |
| `--no-install` | Writes the files only |

Every project is the same monorepo, with checked import boundaries, tests, Git hooks, CI and Diátaxis documentation. The API is Fastify and tRPC with Zod and InversifyJS, in vertical slices, and the database is Postgres with Drizzle. A frontend starts from its framework's official starter, with one shadcn/ui package beside it, and differs from the others only in what the framework requires.

Not covered yet: sign-in, billing, single sign-on, background jobs and file storage. A project adds each one when it needs it.

## Change it

| Folder | Holds |
| --- | --- |
| `skills/<name>/` | One skill, with its `references/` |
| `starters/base/` | What every project gets: the monorepo's conventions and tooling |
| `starters/frontend/`, `starters/backend/`, `starters/database/` | One layer for each technology, copied over the base when chosen |
| `starters/integrations/` | What exists only when two layers meet, such as the API client of a frontend |
| `starters/addons/` | The open-source files |
| `starters/licenses/` | Licence texts |
| `scripts/` | The generator's TypeScript source and its build |
| `dist/` | The generator as JavaScript, committed so it runs without installing anything |
| `tests/` | Checks for the skills, the generator and every supported configuration |

A starter is a composition of plain layers. A file whose content depends on an option is a Handlebars template, with the suffix `.hbs`. Everything else is copied as it is.

```sh
pnpm install
pnpm build       # after changing scripts/
pnpm test        # generates every supported configuration and runs its checks
```

Add a rule only after the same problem has happened twice.

## License

[MIT](LICENSE). Use it in your projects, teams and tools.
