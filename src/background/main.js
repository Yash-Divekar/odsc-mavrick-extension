import { Orchestrator } from '../core/orchestrator.js';

// Initialize the Orchestrator
const orchestrator = new Orchestrator();

// Listen for messages from the popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'START_TASK') {
        handleStartTask(request.payload, sendResponse);
        return true; // Keep channel open for async response
    }
});

async function handleStartTask(payload, sendResponse) {
    try {
        const { task, url, apiKey, model } = payload;

        // Securely update API Key if provided
        if (apiKey) {
            await orchestrator.memory.set('geminiApiKey', apiKey);
        }

        // Run the full workflow
        // The Orchestrator manages its own logging to memory, 
        // which the popup polls.
        orchestrator.run(task, url, model).catch(err => {
            console.error("Orchestrator Backend Error:", err);
        });

        sendResponse({ status: 'started', message: 'Agent Swarm Deployed.' });

    } catch (error) {
        console.error('Task Start Error:', error);
        sendResponse({ status: 'error', message: error.message });
    }
}
