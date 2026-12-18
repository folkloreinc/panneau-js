import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { globSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

/**
 * The story files without a `visual` tag. The plugin only runs the tagged stories, but it would
 * still load every file to read their tags: excluding the others saves most of the run.
 */
const untagged = globSync('packages/*/src/**/*.stories.tsx', {
    // Not the folders of the references, which are named after the story files.
    exclude: ['**/__screenshots__/**'],
}).filter((file) => !/tags: \[[^\]]*'visual'/.test(readFileSync(file, 'utf8')));

/**
 * Screenshots of the stories tagged `visual`, compared with the references next to them
 * (`__screenshots__/<file>/<story>-chromium-linux.png`), with Vitest's `toMatchScreenshot`
 * (decision 0139, docs/ci.md).
 *
 * The references are made by CI, on Linux: the fonts render differently on macOS. On another
 * system, the first run writes references for that system (ignored by git), and the next runs
 * compare with them, which is enough to see what a change does locally.
 *
 *     npm run test:visual
 */
export default defineConfig({
    plugins: [
        storybookTest({
            configDir: '.storybook',
            tags: { include: ['visual'] },
            // axe runs in the other Storybook jobs.
            initialGlobals: { a11y: { manual: true } },
        }),
    ],
    test: {
        name: 'storybook-visual',
        exclude: untagged,
        setupFiles: ['./config/vitest.visual.setup.ts'],
        // Each failing story leaves its screenshot and the difference with the reference here,
        // which CI uploads as an artifact.
        attachmentsDir: '.vitest-attachments',
        // Writing the references and the differences: Storybook's plugin turns writing off unless
        // the config allows it. The server only listens on localhost.
        api: { allowWrite: true },
        browser: {
            enabled: true,
            headless: true,
            provider: playwright({
                contextOptions: {
                    deviceScaleFactor: 1,
                    locale: 'en-US',
                    timezoneId: 'America/Toronto',
                    colorScheme: 'light',
                    reducedMotion: 'reduce',
                },
            }),
            instances: [{ browser: 'chromium' }],
            // Only the screenshots that the test takes, not one more of every failure.
            screenshotFailures: false,
            expect: {
                toMatchScreenshot: {
                    comparatorName: 'pixelmatch',
                    // Not a single pixel of difference: the rendering is stable (decision 0139),
                    // and a layout defect can be a few pixels.
                    comparatorOptions: { threshold: 0.1, allowedMismatchedPixels: 0 },
                },
            },
        },
    },
});
