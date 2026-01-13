chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name.startsWith("post-reminder-")) {
        chrome.notifications.create({
            type: "basic",
            iconUrl: "icons/icon128.svg",
            title: "LinkedIn Post Reminder 🚀",
            message: "It's time to post! Open the extension to paste your content.",
            buttons: [{ title: "Open LinkedIn" }],
            priority: 2
        });
    }
});

chrome.notifications.onButtonClicked.addListener((notifId, btnIdx) => {
    if (btnIdx === 0) {
        chrome.tabs.create({ url: "https://www.linkedin.com/feed/" });
    }
});
