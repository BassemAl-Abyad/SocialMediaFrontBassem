const firebaseConfig = {
  apiKey: "AIzaSyB9s1ahWx6ufEJCwvXKCgUMRuEEsG5N0VA",
  authDomain: "social-app-bassem.firebaseapp.com",
  projectId: "social-app-bassem",
  storageBucket: "social-app-bassem.firebasestorage.app",
  messagingSenderId: "1057883158637",
  appId: "1:1057883158637:web:50d3f639a82603889da764",
  measurementId: "G-KWVM03CKYJ",
};

const BACKEND_URL = "http://localhost:3000/send-notification";

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();
let latestToken = null;

const log = (message) => {
  const logEl = document.getElementById("log");
  logEl.textContent += "\n" + message;
  logEl.scrollTop = logEl.scrollHeight;
};

const requestNotificationPermission = async () => {
  log("Requesting notification permission...");
  try {
    const permission = await Notification.requestPermission();
    log("Permission status: " + permission);
  } catch (error) {
    log("Permission request failed: " + error);
  }
};

const getFcmToken = async () => {
  log("Getting FCM token...");
  try {
    const token = await messaging.getToken({
      vapidKey:
        "BBzBHWlosj3jy-cb9AY-iTN7NKLT3dtYo_3mB9M5LciC17Ug08HHBpT5He9nuy4Pnb-_JfeAluzkcIdBqUEPpXs",
    });
    if (token) {
      latestToken = token;
      document.getElementById("logToken").disabled = false;
      log("FCM token received:\n" + token);
      log("Use this token in your Firebase backend or test payload.");
    } else {
      log(
        "No token available. Ensure notification permission is granted and service worker is registered.",
      );
    }
  } catch (error) {
    log("Error retrieving token: " + error);
  }
};

const sendNotification = async (token) => {
  const statusEl = document.getElementById("status");
  if (!token) {
    const message =
      "No token available. Get a token first or paste one into the input.";
    log(message);
    statusEl.innerHTML =
      '<span class="text-danger">Failed: token missing</span>';
    return;
  }

  log("Sending notification token to backend...");
  try {
    const response = await fetch(BACKEND_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ token }),
    });

    if (!response.ok) {
      throw new Error(`Backend returned status ${response.status}`);
    }

    const data = await response.json().catch(() => null);
    log(
      "Notification request succeeded." +
        (data ? ` Response: ${JSON.stringify(data)}` : ""),
    );
    statusEl.innerHTML = '<span class="text-success">Notification sent</span>';
  } catch (error) {
    log("Sending notification failed: " + error);
    statusEl.innerHTML = '<span class="text-danger">Failed</span>';
  }
};

messaging.onMessage((payload) => {
  log("Foreground message received: " + JSON.stringify(payload));

  const title =
    payload.notification?.title || payload.data?.title || "New Notification";
  const body =
    payload.notification?.body ||
    payload.data?.body ||
    JSON.stringify(payload.data || payload);
  const options = {
    body,
    icon: payload.notification?.icon || payload.data?.icon || "/favicon.ico",
  };

  if (Notification.permission === "granted") {
    try {
      new Notification(title, options);
    } catch (error) {
      log("Unable to show notification: " + error);
    }
  }
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("firebase-messaging-sw.js")
    .then(() => log("Service worker registered."))
    .catch((err) => log("Service worker registration failed: " + err));
} else {
  log("Service workers are not supported in this browser.");
}

window.addEventListener("DOMContentLoaded", () => {
  document
    .getElementById("requestPermission")
    .addEventListener("click", requestNotificationPermission);
  document.getElementById("getToken").addEventListener("click", getFcmToken);
  document.getElementById("logToken").addEventListener("click", () => {
    if (latestToken) {
      log("Latest token:\n" + latestToken);
    }
  });
  document.getElementById("sendTestBtn").addEventListener("click", () => {
    const token =
      document.getElementById("tokenBox").value.trim() || latestToken;
    sendNotification(token);
  });
});
