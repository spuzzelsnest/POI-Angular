// The Express server (src/srv) serves this build and the API from the same
// origin. To call an API on another host instead, put its full URL here and
// list this site's origin in that server's CORS_ORIGIN.
export const environment = {
  production: true,
  version: 'Beta 1.1',
  apiUrl: '/api',
};
