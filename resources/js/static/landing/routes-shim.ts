/**
 * Stand-in for the Wayfinder route helpers (`@/routes`, `@/routes/studies`,
 * `@/routes/admin`) in the static build of the landing page. The static copy
 * has no app behind it, so every app link is a placeholder.
 */
type StaticRoute = { url: string; method: 'get' };

const placeholder = (): StaticRoute => ({ url: '#', method: 'get' });

export const home = placeholder;
export const login = placeholder;
export const register = placeholder;
export const dashboard = placeholder;
export const privacy = placeholder;
export const terms = placeholder;
export const create = placeholder;
