// popup.js

const toggleBtn = document.getElementById("toggleBtn");
const testBtn = document.getElementById("testBtn");
const dot = document.getElementById("dot");
const statusText = document.getElementById("statusText");
const countEl = document.getElementById("count");

// Load saved state
chrome.storage.local.get(["isRunning", "sessionCount"], (data) => {
  countEl.textContent = data.sessionCount || 0;
  updateUI(data.isRunning || false);
});

// Start / Stop
toggleBtn.addEventListener("click", () => {
  chrome.storage.local.get(["isRunning"], (data) => {
    if (data.isRunning) {
      chrome.runtime.sendMessage({ action: "stopTimer" }, () => {
        updateUI(false);
      });
    } else {
      chrome.runtime.sendMessage({ action: "startTimer" }, () => {
        updateUI(true);
      });
    }
  });
});

// Test button
testBtn.addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "testNotification" });
  testBtn.textContent = "✅ Sent!";
  setTimeout(() => { testBtn.textContent = "🔔 Test Notification"; }, 2000);
});

function updateUI(isRunning) {
  if (isRunning) {
    dot.classList.add("on");
    statusText.textContent = "Running — every 20 min";
    toggleBtn.textContent = "⏹ Stop Reminder";
    toggleBtn.classList.add("stop");
  } else {
    dot.classList.remove("on");
    statusText.textContent = "Not Running";
    toggleBtn.textContent = "▶ Start Reminder";
    toggleBtn.classList.remove("stop");
  }
}