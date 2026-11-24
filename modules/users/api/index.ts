/**
 * Users module — API surface.
 *
 * Re-export only. The HTTP layer lives in lib/api/user.api.ts and uses
 * the shared Axios client with its interceptors; this module must not
 * create a second one.
 */
export { userApi } from '@/lib/api/user.api';
