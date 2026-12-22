self.addEventListener("install", event => self.skipWaiting());
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
self.addEventListener("push", event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) {}
  const title = data.title || "Prasad Gold Alert";
  const options = {
    body: data.body || "A new TradingView signal arrived.",
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    data: { url: "/" },
    tag: data.tag || "gold-signal",
    renotify: true
  };
  event.waitUntil(self.registration.showNotification(title, options));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil(clients.matchAll({type:"window", includeUncontrolled:true}).then(list => {
    for (const client of list) if ("focus" in client) return client.focus();
    return clients.openWindow("/");
  }));
});