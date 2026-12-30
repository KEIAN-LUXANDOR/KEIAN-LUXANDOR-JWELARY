// Everything the website keeps from the backend for 60 seconds has this tag (catalog.ts, siteContent.ts).
// A saved change in the admin clears it at once (app/api/admin/[...path]/route.ts), so the shop shows it immediately.
export const BACKEND_TAG = 'backend';
