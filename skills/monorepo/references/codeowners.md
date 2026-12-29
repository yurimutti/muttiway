# CODEOWNERS on GitHub

Use it when more than one team changes the repository. The file is `.github/CODEOWNERS`. The last matching line wins, so the general one comes first. A module's owner also owns its wiring, its transport and its screens:

```text
*                                        @company/platform
/libs/tasks/                             @company/tasks
/apps/server/src/composition/tasks.ts    @company/tasks
/apps/server/src/routes/tasks.ts         @company/tasks
/apps/web/src/tasks/                     @company/tasks
```

- The file alone only requests a review. To require it, turn on "Require review from Code Owners" for `main`.
- Each team needs write access to the repository. GitHub skips an owner that does not exist or has no access.
- Private repositories need a paid GitHub plan for this.
