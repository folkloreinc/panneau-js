/** `process.env.NODE_ENV`, as the bundler of an app replaces it: in a browser, `process` doesn't exist. */
declare const process: { env: { NODE_ENV?: string } };

/** Whether the app runs in development, where warnings for its developers go to the console. */
export function isDevelopment(): boolean {
    try {
        return process.env.NODE_ENV !== 'production';
    } catch {
        return false;
    }
}
