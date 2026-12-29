// =============================================================================
// Damanak (ضمانك) — Lightweight Network-First Service Worker
// Purpose:
//   1. Enables native PWA "Add to Home Screen" installation on Chrome/Android.
//   2. Enables system notification bar popups via registration.showNotification().
//   3. Avoids stale-cache issues so every GitHub Pages update loads fresh.
// Note: Named "damanak-sw.js" to match the early guard in index.html.
// =============================================================================

// Activate updated worker immediately without waiting for old tabs to close
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Pure network pass-through for same-origin GET requests (no stale HTML caching)
self.addEventListener('fetch', (event) => {
  try {
    const req = event.request;
    if (!req || req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;
    event.respondWith(fetch(req));
  } catch {
    // Allow browser default network handling if URL parsing fails
  }
});

// Focus an open Damanak tab (or open a new one) when the user taps a notification
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if (client.url.includes('index.html') || client.url.startsWith(self.registration.scope)) {
            if ('focus' in client) return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow('./index.html');
        }
      })
      .catch(() => {})
  );
});