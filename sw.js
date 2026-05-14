self.addEventListener("install", (event) => {
  console.log("Service Worker Installed");
  self.skipWaiting();
});
self.addEventListener("message", (event) => {
  if (event.data.type === "show_notification") {
    let taskTitle = event.data.title;
    self.registration.showNotification("To DO Reminder", {
      body: taskTitle,
    });
  }
});
self.addEventListener("notificationclick", (event) => {
  console.log(event);
  event.notification.close();
});
