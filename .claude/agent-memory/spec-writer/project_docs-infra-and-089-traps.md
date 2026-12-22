---
name: project-docs-infra-and-089-traps
description: How the docs/MCP hosting is wired (CloudFront, rzone.de DNS, sync --delete, 404 fallback) and the traps found while specifying the domain move and demo app (089)
metadata:
  type: project
---

Facts read on 2026-12-20 (verify with `dig`/`curl -sI`, both read-only, before relying on them):

- `design.life-cockpit.de` is a CNAME to the old stack's CloudFront distribution (`dig` shows it); `life-cockpit.de` is served by `rzone.de` name servers, so the Route 53 zone in `tools/infra/lib/docs-stack.ts` does not make that name resolve. Replacing the distribution would change the CloudFront name and kill the old host.
- `lifecorner.de` is delegated to Route 53 and its apex already answers from CloudFront: docs go to `design.lifecorner.de`, never the apex.
- The stack is in eu-central-1, the certificate must be in us-east-1 and is imported by hard-coded ARN; agents can't run `cdk` or `aws` (settings deny), so owner-only inputs (zone ID, cert ARN) are *Open questions* that block the release, not the design.
- `deploy-docs.yml` does `aws s3 sync --delete` of Storybook to the bucket root (would delete a `demo/` prefix) and the distribution maps 404 to `/index.html` with 200 (an unknown demo path would show the Storybook shell).

Spec traps from 089:

- A 301 turns a POST into a GET in most clients: redirecting `/mcp` breaks MCP configs. Decide "serve `/mcp` on both hosts, redirect pages".
- Hit-area arithmetic: a 44 px target around a visual box `v` with neighbours at gap `g` overlaps by `max(0, 44 - (v + g))`. `sm` is 35.5 px (0.5 px overlap at 8 px stacked), icon-only `sm` 30, `md` 36, `xs` 25. The requester's "no overlap at 8 px" holds only for labelled buttons side by side.
- `lc-chat` `touch` keeps the 44 px hit area at every width; the finance-intelligence gap row says "below 1024 px". Choose and write the width as an Assumption.
- Backlog rows 088-n1…n3 were folded into 089 because the request touches the changelog, the neutral guard spec and the stories the demo copies its activity text from.

Related: [[project-requesters-and-spec-traps]], [[project-kit-consumers]]
