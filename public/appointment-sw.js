self.addEventListener('push',event=>{
  event.waitUntil(self.registration.showNotification('ManiMiro · Afspraakherinnering',{
    body:'Je hebt binnen 24 uur een nagelafspraak. Open je agenda voor de details.',
    icon:'./assets/manimiro.png'
  }));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil(self.clients.openWindow('./salon.html?afspraken'));
});
