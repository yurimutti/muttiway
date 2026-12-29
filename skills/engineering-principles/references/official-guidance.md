# Finding official guidance

How to find what a framework or a library says about itself, for the version that is installed. This file teaches no framework. It says where to look.

## The installed version

Read it from the lockfile, or from the installed package's own manifest. A range in the project's manifest is not a version, and memory is not a source.

## Where to look

Stop at the first place that answers.

| Place | What is there |
| --- | --- |
| The project's agent files | A block that a framework's own tool wrote into `AGENTS.md`, between its markers. Follow it, and never edit inside the markers. |
| Inside the installed package | Documentation or skills shipped with the package, which match the version by construction: a `docs/`, `dist/docs/` or `skills/` folder |
| The tool's own command or server | A documentation command of its CLI, or a documentation server the project already configures |
| The documentation site | `llms.txt` at its root, and the pages of the installed major where the site keeps them |
| The repository | The documentation at the tag of the installed version |

In a JavaScript project, this lists what the installed packages ship. Run it in the package that declares the dependency:

```sh
find -L node_modules -maxdepth 3 -type d \( -name skills -o -name docs \) -not -path '*/.*'
```

In another language, look the same way in the folder where its packages are installed.

## Rules

- A site's default pages describe its latest version. Check that they match the installed one before following them.
- When a package ships nothing and its site has nothing for the installed version, say so in the report and read the package's types and tests. Do not present memory as guidance.
- A framework's own rule about how it works wins over a habit brought from another framework. Server and client components, data loading, rendering and caching are decided by the framework that owns them.
- Installing a skill or a documentation server changes the project. Offer it, and let the user decide.
