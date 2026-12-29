# GitHub

Where the [open-source conventions](../SKILL.md) live on GitHub. GitHub's documentation says how to change each setting.

| Convention | Place |
| --- | --- |
| Private vulnerability reports | Repository settings, under code security. `SECURITY.md` links to the report form. |
| Protected main branch | A branch ruleset for `main`: pull requests only, with the CI jobs as required checks |
| Issue templates | `.github/ISSUE_TEMPLATE/` |
| Proposals | `.github/DISCUSSION_TEMPLATE/rfcs.yml`, which needs Discussions turned on |
| Code scanning | `.github/workflows/codeql.yml` |
| Dependency updates | `.github/dependabot.yml`, grouped so packages that move together arrive in one pull request |
| Code from forks | Workflows use `pull_request`, which runs without secrets. Never `pull_request_target` to run a fork's code. |
| Workflow permissions | Start at `contents: read`, and widen per job |

## Official guidance

<https://docs.github.com/en/communities> and <https://docs.github.com/en/code-security>
