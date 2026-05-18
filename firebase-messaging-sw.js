importScripts('https://www.gstatic.com/firebasejs/9.22.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.22.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyB9s1ahWx6ufEJCwvXKCgUMRuEEsG5N0VA",
  authDomain: "social-app-bassem.firebaseapp.com",
  projectId: "social-app-bassem",
  storageBucket: "social-app-bassem.firebasestorage.app",
  messagingSenderId: "1057883158637",
  appId: "1:1057883158637:web:50d3f639a82603889da764",
  measurementId: "G-KWVM03CKYJ"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title =
    payload.notification?.title ||
    payload.data?.title ||
    'Background Message';
  const options = {
    body:
      payload.notification?.body ||
      payload.data?.body ||
      'You have a new message.',
    icon: payload.notification?.icon || payload.data?.icon || '/favicon.ico',
  };
  self.registration.showNotification(title, options);
});
