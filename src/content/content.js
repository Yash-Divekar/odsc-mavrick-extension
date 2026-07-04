// Listen for extraction requests from the background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'EXTRACT_CONTENT') {
        const content = document.body.innerText;
        sendResponse({ content });
    }
});
