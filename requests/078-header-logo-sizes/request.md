# Request 078: lc-header logo sizes for custom logo sources

- **From:** bundle (life-os)
- **Received:** 2026-12-08
- **Gap IDs:** life-os website relaunch T026 (logo sizes)
- **Referenced files:** /Users/eric/Documents/Projekte/life-cockpit/lc-design-system/tmp/lc-request/bundles/20261208-091318.md
- **Kit version at intake:** 3.56.0

## Requirement (verbatim)

# Bundle of 1 collected requirements

Started by the owner on 2026-12-08 09:13: one request and one version (3.57.0). Each item keeps its requester (from:), its directory (dir:) and its date.

## Item 1 (20261208-034832-97421)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/website-relaunch
date: 2026-12-08 03:48

lc-header: logoSrc/logoDarkSrc/logoDarkEmblemSrc have no matching width/height inputs, so lc-logo renders a custom dark source without a size (darkSrc is sized from srcWidth/srcHeight, which lc-header cannot pass) – layout shift on every page that sets logoDarkSrc. Found in life-os website relaunch T026 (2026-12-08); worked around by using the kit's built-in dark lockup (485 x 100). Suggested: header inputs for the logo sizes, or lc-logo falling back to the built-in size when only the dark source is custom. Not blocking.
