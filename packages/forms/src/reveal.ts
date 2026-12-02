import { createContext } from 'react';

import { type RevealRegistry, createRevealRegistry } from '@panneau/fields/internal';

// Outside `context.ts`, whose hooks the public entry point exports: a public declaration file
// may not reference an internal entry point (decision 0121).

// The reveal registry is in `@panneau/fields`, for the fields that hide some of their own (the
// locales of a localized field).
export { RevealContext, createRevealRegistry } from '@panneau/fields/internal';

/**
 * Where a form asks its sections to open on the paths of its errors after a failed save: every
 * collapsed section that holds one opens. Unlike `RevealContext`, tabs don't follow: one only
 * can show, and each keeps its error count.
 */
export const ErrorSectionsContext = createContext<RevealRegistry>(createRevealRegistry());
