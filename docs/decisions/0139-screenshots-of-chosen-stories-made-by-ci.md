# 0139: Screenshots of a few chosen stories, with references made by CI

- Status: proposed
- Date: 2026-12-18

## Context

The stories run as tests in CI, with their play functions and axe ([0014](0014-testing.md)), but nothing looks at what they draw. Layout defects were found by eye after the merge or the release, and some came back: the filters of a list on two lines, a dropdown menu away from its button, a long label out of its box, a form or a toolbar on a phone. A play function can check a few measures, not the whole page.

A screenshot only helps if it changes when the code does and never otherwise. Two things move pixels without a change of code: the page (an animation, the clock, a font still loading), and the machine. Chromium draws text with the fonts and the font rendering of the system, so the same story differs between macOS and the Linux of CI.

## Decision

- **A few stories, chosen.** A story is screenshotted when it has the tag `visual` (`tags: ['visual']` on the story, not on its file). The set aims at the views where defects came back, in their limit states: many filters, long labels, an open menu, a phone width (390 px, a viewport of the story) and the desktop. It stays around twenty stories: a story is added for a defect that a screenshot would have caught.
- **Vitest's own screenshots.** `npm run test:visual` (`vitest.visual.config.ts`) runs the tagged stories with Storybook's Vitest plugin, in Chromium, as the other Storybook tests do. Once a story has rendered and its play function has passed, `toMatchScreenshot` compares the whole page with its reference, `__screenshots__/<story file>/<story>-chromium-linux.png` next to the story file. No new dependency and no service.
- **A still page.** The browser has a fixed locale, time zone and color scheme, reduced motion, and a device scale of 1. `Date` is frozen, animations and transitions take no time, the caret is hidden, the pointer moves away, and the screenshot waits for the fonts, the named icons and the images. Vitest takes screenshots until two in a row are the same. Then not one pixel may differ from the reference.
- **The references are made by CI, on Linux.** The `Screenshots` job of CI compares on `ubuntu-24.04`, with the Chromium of the Playwright version of the lockfile, and the references come from that job, nowhere else. We don't use a container to make them locally: it is one more tool to install, Docker isn't on every machine, and on an Apple Silicon Mac it is another architecture, which isn't guaranteed to draw the same pixels either.
- **On another system**, `npm run test:visual` writes references for that system (`-chromium-darwin.png`, ignored by git) on its first run, and compares with them after. It shows what a change does locally, before and after; it is not in `npm run verify`.
- **Accepting a change.** When a screenshot differs, or a tagged story has no reference yet, the job fails, uploads the reference, the new screenshot and the difference as the artifact `screenshots`, and its summary gives the command that takes them:

    ```bash
    node scripts/screenshots.js accept <run id or URL>
    ```

    It downloads the artifact with `gh` and writes the new screenshots in place of the references. The author looks at them (`git diff` shows the images), commits them, and the reviewer sees them in the pull request.

- **Only the affected packages.** On pull requests, the job runs the tagged stories of the packages that `scripts/affected.js` selects, like the other Storybook jobs. A pull request that changes a shared file, and pushes to `v5.x`, run them all.

## Consequences

- A layout defect in a tagged story fails the pull request that brings it, with an image of the difference, instead of being found after the release.
- An intended change to a tagged story's look costs a commit of its new references, made from the job's artifact, not on the author's machine.
- What changes the system of the CI runner (a new image of `ubuntu-24.04` with other fonts) or Chromium (a new Playwright in the lockfile) can change every screenshot without a change of code: the pull request that brings it accepts them all at once.
- A story that is renamed or removed leaves its reference: remove it with the story.
- Stories without the tag are not screenshotted: a defect elsewhere is still found by eye, and then gets a tagged story.
