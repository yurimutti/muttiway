---
name: security-review
description: Reviews a project's own security boundaries, covering trusted origins and CORS, secrets, authorisation and user isolation, and outbound requests to providers. Use for a security-focused review, or whenever one of these boundaries changes.
---

# Review security boundaries

Read the nearest `AGENTS.md`, when there is one, and the live configuration of the server and of each provider client. Review the attack surface this project has today. Do not produce a general checklist.

Trace:

1. **Origins.** Which rule decides a trusted origin, and whether it holds in every way the project is deployed: local, self-hosted and hosted. Never weaken cookies, redirects or authorisation for one of them.
2. **Secrets.** Whether each one is required and validated at startup, and never logged or sent to a client.
3. **Identity and isolation.** Whether identity comes from the session, and every read and write is scoped to that user. A public handle or an id the client sends is data, not proof of ownership. Another user's id answers exactly like a missing one.
4. **Redirects.** Whether callback paths, error destinations and return addresses are fixed or validated, never reflected. A return address accepts only a path on the same site.
5. **Outbound requests.** Whether provider hosts are fixed, user input is limited to known ids, responses are validated, and an error neither discloses a credential nor starts a retry storm.
6. **Library defaults.** Whether each default that matters for security, such as a session's lifetime, is stated in the configuration, so an upgrade cannot move it.

Sign-in, sessions, cookies, CSRF and OAuth belong to the authentication library in use. Review them against that library's official security documentation, and do not restate it here.

Prefer the framework's, the URL parser's, the database's and the provider client's own primitives to a local mechanism.

Report what can be exploited, what data is exposed, or which defence was weakened, with the path that reaches it. Do not report hardening that has no path in this project.
