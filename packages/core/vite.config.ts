import { definePackageConfig } from '../../config/vite.package.ts';

export default definePackageConfig({
    root: import.meta.dirname,
    entries: {
        index: 'src/index.ts',
        internal: 'src/internal.ts',
    },
    react: true,
    environment: 'jsdom',
});
