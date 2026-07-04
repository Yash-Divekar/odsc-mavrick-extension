import { BaseAgent } from './base_agent.js';

export class DocScannerAgent extends BaseAgent {
    constructor(llm) {
        super('SCANNER');
        this.llm = llm;
    }

    async execute(payload) {
        const { url, focus } = payload;
        let textContent = '';

        try {
            // 1. Try Direct Fetch
            const res = await fetch(url);
            if (!res.ok) throw new Error(`Status ${res.status}`);
            const rawHtml = await res.text();

            // Clean HTML
            textContent = rawHtml.replace(/<script[^>]*>([\S\s]*?)<\/script>/gmi, "")
                .replace(/<style[^>]*>([\S\s]*?)<\/style>/gmi, "")
                .replace(/<\/?[^>]+(>|$)/g, " ");

        } catch (fetchError) {
            // 2. Fallback: Check if Active Tab matches URL
            try {
                const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
                if (tabs[0] && (tabs[0].url === url || tabs[0].url.includes(url))) {
                    // Send message to content script
                    const response = await chrome.tabs.sendMessage(tabs[0].id, { action: 'EXTRACT_CONTENT' });
                    if (response && response.content) {
                        textContent = response.content;
                    } else {
                        throw new Error('Content script failed');
                    }
                } else {
                    throw fetchError;
                }
            } catch (tabError) {
                return this.createResult({ url, content: `Error fetching (${fetchError.message}) and Content Script failed.` });
            }
        }

        // Truncate
        const croppedText = textContent.substring(0, 15000);

        // 3. Smart Extract
        const prompt = `
      We are looking for information about: "${focus}".
      Here is the raw page content (truncated):
      
      ${croppedText}
      
      Extract ONLY the code examples, API props, and installation instructions relevant to "${focus}".
      Discard marketing fluff, navbars, and footers.
      Format as Markdown.
    `;

        const system = "You are a Documentation Researcher.";
        const extracted = await this.llm.generate(prompt, system, false);

        return this.createResult(extracted);
    }
}
