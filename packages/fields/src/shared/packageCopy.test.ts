import { describe, expect, it, vi } from 'vitest';

import { registerPackageCopy } from './packageCopy';

describe('registerPackageCopy', () => {
    it('warns once, in development, when a package is loaded twice', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
        registerPackageCopy('@panneau/test-copy', '5.0.0');
        expect(warn).not.toHaveBeenCalled();
        registerPackageCopy('@panneau/test-copy', '5.0.1');
        registerPackageCopy('@panneau/test-copy', '5.0.2');
        expect(warn).toHaveBeenCalledExactlyOnceWith(
            expect.stringContaining(
                'Two copies of @panneau/test-copy are loaded (5.0.0 and 5.0.1)',
            ),
        );
        warn.mockRestore();
    });

    it('says nothing in production', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
        vi.stubEnv('NODE_ENV', 'production');
        registerPackageCopy('@panneau/test-production', '5.0.0');
        registerPackageCopy('@panneau/test-production', '5.0.1');
        expect(warn).not.toHaveBeenCalled();
        vi.unstubAllEnvs();
        warn.mockRestore();
    });
});
