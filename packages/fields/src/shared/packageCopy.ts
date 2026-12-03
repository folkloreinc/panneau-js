/** `process.env.NODE_ENV`, as the bundler of an app replaces it: in a browser, `process` doesn't exist. */
declare const process: { env: { NODE_ENV?: string } };

function isDevelopment(): boolean {
    try {
        return process.env.NODE_ENV !== 'production';
    } catch {
        return false;
    }
}

/**
 * Says, once in development, that a package of Panneau is loaded twice, as `registerPackageCopy()`
 * of `@panneau/core` does, which this package doesn't depend on. Each copy has its own React
 * context: the field types registered with one copy aren't seen by the fields of the other, which
 * then say that a plugin is missing.
 */
export function registerPackageCopy(name: string, version: string): void {
    if (!isDevelopment()) {
        return;
    }
    const key = Symbol.for(name);
    const copies = globalThis as unknown as Record<symbol, string[] | undefined>;
    const versions = copies[key];
    if (versions === undefined) {
        copies[key] = [version];
        return;
    }
    versions.push(version);
    if (versions.length === 2) {
        console.warn(
            `[panneau] Two copies of ${name} are loaded (${versions.join(' and ')}): what one copy provides (plugins, field types) isn't seen by the components of the other. Run \`npm ls ${name}\` and dedupe, for instance by adding ${name} to the dependencies of the project.`,
        );
    }
}
