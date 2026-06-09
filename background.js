// background.js

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({
    isRunning: false,
    sessionCount: 0
  });
});

// Alarm triggers every 20 minutes
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "breakReminder") {
    chrome.notifications.create("breakNotif", {
      type: "basic",
      iconUrl: "icon.png",
      title: "⏰ Time for a Break!",
      message: "You worked 20 minutes! Take a 5-minute break. Stand up and rest your eyes! 👀",
      buttons: [
        { title: "✅ Start Break" },
        { title: "⏭️ Skip" }
      ],
      requireInteraction: true,
      priority: 2
    });

    chrome.storage.local.get(["sessionCount"], (result) => {
      chrome.storage.local.set({ sessionCount: (result.sessionCount || 0) + 1 });
    });
  }

  if (alarm.name === "breakOver") {
    chrome.notifications.create("backToWork", {
      type: "basic",
      iconUrl: "icon.png",
      title: "💪 Break Over!",
      message: "5 minutes done! Time to get back to work. You're doing great! 🚀",
      priority: 2
    });
  }
});

// Handle notification buttons
chrome.notifications.onButtonClicked.addListener((notifId, buttonIndex) => {
  if (notifId === "breakNotif") {
    chrome.notifications.clear("breakNotif");
    if (buttonIndex === 0) {
      // Start 5-minute break countdown
      chrome.alarms.create("breakOver", { delayInMinutes: 5 });
    }
  }
});

// Listen to messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "startTimer") {
    chrome.alarms.create("breakReminder", {
      delayInMinutes: 20,
      periodInMinutes: 20
    });
    chrome.storage.local.set({ isRunning: true });
    sendResponse({ status: "started" });
  }

  if (message.action === "stopTimer") {
    chrome.alarms.clear("breakReminder");
    chrome.alarms.clear("breakOver");
    chrome.storage.local.set({ isRunning: false });
    sendResponse({ status: "stopped" });
  }

  if (message.action === "testNotification") {
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icon.png",
      title: "🧪 Test Notification",
      message: "Break Reminder is working correctly! 🎉",
      priority: 2
    });
    sendResponse({ status: "sent" });
  }

  return true;
});