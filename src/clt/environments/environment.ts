// This file is replaced by environment.prod.ts in production builds
// (see "fileReplacements" in angular.json).
// In development, /api is proxied to the Express backend (see proxy.conf.json).

export const environment = {
  version: 'Beta 1.1',
  production: false,
  apiUrl: '/api',
};
