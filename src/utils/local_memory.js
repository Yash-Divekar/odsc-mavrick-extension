export class LocalMemory {
    constructor() {
        this.store = chrome.storage.local;
    }

    async get(key) {
        const result = await this.store.get([key]);
        return result[key];
    }

    async set(key, value) {
        await this.store.set({ [key]: value });
    }

    async addLog(agent, message) {
        const data = await this.get('agentLogs') || [];
        data.push({ agent, message, timestamp: Date.now() });
        await this.set('agentLogs', data);
    }

    async clearLogs() {
        await this.set('agentLogs', []);
        await this.set('context', {});
        await this.set('finalResult', null);
    }

    async updateContext(key, value) {
        const context = await this.get('context') || {};
        // Merge or set
        // For simplicity, we might store lists of parsed docs, etc.
        if (!context[key]) context[key] = [];
        if (Array.isArray(context[key])) {
            context[key].push(value);
        } else {
            context[key] = value;
        }
        await this.set('context', context);
    }

    async getAll_Context() {
        return await this.get('context') || {};
    }

    async saveFinalResult(code) {
        await this.set('finalResult', code);
    }

    async getApiKey() {
        return await this.get('geminiApiKey');
    }
}
