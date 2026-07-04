document.addEventListener('DOMContentLoaded', async () => {
    const startBtn = document.getElementById('startBtn');
    const apiKeyInput = document.getElementById('apiKey');
    const logsDiv = document.getElementById('logs');
    const statusArea = document.getElementById('statusArea');
    const resultArea = document.getElementById('resultArea');
    const codeOutput = document.getElementById('codeOutput');

    const modelSelect = document.getElementById('modelSelect');

    // Load saved API key and Model
    const stored = await chrome.storage.local.get(['geminiApiKey', 'selectedModel']);
    if (stored.geminiApiKey) {
        apiKeyInput.value = stored.geminiApiKey;
    }
    if (stored.selectedModel) {
        modelSelect.value = stored.selectedModel;
    }

    // Poll for logs (simple implementation for MVP)
    setInterval(async () => {
        const data = await chrome.storage.local.get(['agentLogs', 'finalResult']);

        if (data.agentLogs && data.agentLogs.length > 0) {
            statusArea.classList.remove('hidden');
            logsDiv.innerHTML = data.agentLogs.map(log => `
        <div class="log-item">
          <span class="log-agent">[${log.agent}]</span>
          <span>${log.message}</span>
        </div>
      `).join('');
            logsDiv.scrollTop = logsDiv.scrollHeight;
        }

        if (data.finalResult) {
            resultArea.classList.remove('hidden');
            codeOutput.textContent = data.finalResult;
        }
    }, 1000);

    startBtn.addEventListener('click', async () => {
        const apiKey = apiKeyInput.value.trim();
        const docUrl = document.getElementById('docUrl').value.trim();
        const task = document.getElementById('taskInput').value.trim();
        const model = modelSelect.value;

        if (!apiKey || !task) {
            alert('Please provide an API Key and a Task.');
            return;
        }

        // Save preferences
        await chrome.storage.local.set({ selectedModel: model });

        // Reset UI
        await chrome.storage.local.set({ agentLogs: [], finalResult: null });
        statusArea.classList.add('hidden');
        resultArea.classList.add('hidden');
        logsDiv.innerHTML = '';

        // Send message to background
        chrome.runtime.sendMessage({
            action: 'START_TASK',
            payload: { apiKey, url: docUrl, task, model }
        }, (response) => {
            if (response && response.status === 'error') {
                alert('Error: ' + response.message);
            }
        });
    });
});
