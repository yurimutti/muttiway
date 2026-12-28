---
name: security-review
description: Review Acme trusted origins, CORS, secrets, provider HTTP, and SSRF-sensitive outbound URLs. Use for security-focused review or whenever these boundaries change.
---

# Review Acme security boundaries

Read the nearest `AGENTS.md` and live server/provider configuration. Focus on
Acme's current attack surfaces rather than producing a generic security
checklist.

Trace:

1. **Origins:** which trusted origin rules apply in local, self-hosted, and
   hosted deployments.
2. **Secrets:** whether secrets are required/validated at startup and never
   logged or exposed.
3. **Outbound HTTP:** whether provider hosts are fixed, user input is limited to
   known ids, responses are schema-validated, and errors do not disclose
   credentials or create retry storms.

Prefer Fastify, URL, database constraints, and provider-client primitives over
custom HTTP frameworks. Report concrete exploitability, data exposure, or
weakened defense; do not flag theoretical hardening with no relevant path.
