# muttiway

Skills and a project template that teach any LLM to build web projects my way.

The skills follow the [Agent Skills](https://agentskills.io) format. A project created here does not depend on this repository.

## Install

Once per computer. While this repository is private, Git must have access to it.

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

> Create a project for support tickets, with an API and a Vite frontend.

In Claude Code you can also call a skill by name, such as `/muttiway:create-project`. Without installing, tell the LLM to read `AGENTS.md` in this folder.

### Update

| Tool | Command |
| --- | --- |
| Claude Code | `claude plugin marketplace update muttiway && claude plugin update muttiway@muttiway` |
| Codex | `codex plugin marketplace upgrade muttiway && codex plugin add muttiway@muttiway` |
| Any other | `npx skills update -g` |

## Skills

| Kind | Skills | Answer |
| --- | --- | --- |
| **Do** | `create-project`, `add-feature`, `grow-project` | Which steps, in which order, and when is it finished? |
| **Decide** | `backend-architecture`, `frontend-architecture`, `code-quality`, `project-docs`, `open-source-repository` | How should this part look? |
| **Why** | `engineering-principles` | What holds in any stack? |

## Create a project by hand

```sh
node skills/create-project/scripts/create.ts ../my-project --web vite
```

| `--web` | Frontend |
| --- | --- |
| `vite` | React single-page app |
| `next` | Next.js |
| `both` | Both, sharing one API |
| `none` | API only |

Add `--open-source` for the community files. The script needs Node 24, pnpm and git.

A project gets Fastify, tRPC, Zod and Inversify in vertical slices, Postgres with Drizzle, checked import boundaries, tests, CI and Diátaxis docs. Frontends share one shadcn/ui package. Lint rejects comments. `docs/reference/library-skills.md` lists the official skill or documentation of every library. It has no sign-in or deployment.

## Change it

| Folder | Holds |
| --- | --- |
| `skills/<name>/` | One responsibility. It works when installed alone, apart from the skills it names. |
| `skills/create-project/assets/` | The project template and the open-source files |
| `scripts/` | Checks for this repository |
| `plugin.json`, `.claude-plugin/` | What tools need to load this folder as a plugin |

Run `node scripts/test.ts` after any change. It checks the skills, creates all four kinds of project and runs every check in each, in about a minute and a half.

Add a rule only after the same problem has happened twice.
