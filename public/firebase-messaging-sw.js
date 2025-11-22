importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyCZ0j5LaOeyCSHDpL_8S4dfqenqQimnfWs",
  authDomain: "telegram-3cede.firebaseapp.com",
  projectId: "telegram-3cede",
  storageBucket: "telegram-3cede.firebasestorage.app",
  messagingSenderId: "4001271146",
  appId: "1:4001271146:web:9861f525349f941c546913",
  measurementId: "G-TD2YW9NTW0",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
//   console.log('Received background message:', payload);
  
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/firebase-logo.png' // Add your icon
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});