self.addEventListener("push", (event) => {
  let tag = "dose-rehearsal";
  try {
    tag = event.data.json().tag || tag;
  } catch {
    // The notification contains no patient information.
  }
  event.waitUntil(self.registration.showNotification("Dose Rehearsal", {
    body: "Open the fictional workspace to see your reminder.",
    tag,
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const target = new URL("/#prescriptions", self.location.origin).href;
    for (const client of await self.clients.matchAll({ type: "window", includeUncontrolled: true })) {
      if (client.url === target) return client.focus();
    }
    return self.clients.openWindow(target);
  })());
});
