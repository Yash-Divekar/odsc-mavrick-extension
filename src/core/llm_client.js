const FREE_MODELS = [
    'google/gemini-2.0-flash-exp:free',
    'google/gemini-exp-1206:free',
    'meta-llama/llama-3.2-11b-vision-instruct:free',
    'meta-llama/llama-3-8b-instruct:free',
    'microsoft/phi-3-medium-128k-instruct:free',
    'huggingfaceh4/zephyr-7b-beta:free'
];

export class LLMClient {
    constructor(apiKey, provider = 'openrouter', model) {
        this.apiKey = apiKey;
        this.provider = provider;
        this.preferredModel = model || 'google/gemini-2.0-flash-exp:free';
        this.baseUrl = provider === 'openrouter'
            ? 'https://openrouter.ai/api/v1/chat/completions'
            : 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';
    }

    async generate(prompt, systemPrompt, jsonMode = false) {
        if (this.provider === 'openrouter') {
            return this._callOpenRouter(prompt, systemPrompt, jsonMode);
        } else {
            return this._callGemini(prompt, systemPrompt, jsonMode);
        }
    }

    async _callOpenRouter(prompt, systemPrompt, jsonMode) {
        // Construct array of models to try: preferred first, then the rest of FREE_MODELS
        const modelsToTry = [
            this.preferredModel,
            ...FREE_MODELS.filter(m => m !== this.preferredModel)
        ];

        for (const model of modelsToTry) {
            try {
                // If we've failed over, we might want to wait a split second
                if (model !== this.preferredModel) {
                    await new Promise(r => setTimeout(r, 1000));
                }

                const response = await fetch(this.baseUrl, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json',
                        'HTTP-Referer': 'https://mavrick.ai',
                    },
                    body: JSON.stringify({
                        model: model,
                        messages: [
                            { role: 'system', content: systemPrompt },
                            { role: 'user', content: prompt }
                        ],
                        response_format: jsonMode ? { type: 'json_object' } : undefined
                    })
                });

                if (response.status === 429) {
                    console.warn(`Model ${model} hit 429 Rate Limit. Switching...`);
                    continue; // Try next model
                }

                if (!response.ok) {
                    throw new Error(`OpenRouter API Error: ${response.status}`);
                }

                const data = await response.json();
                if (!data.choices || data.choices.length === 0) {
                    // Sometimes models return empty content on error
                    throw new Error('Empty response from model');
                }
                const content = data.choices[0].message.content;
                return jsonMode ? JSON.parse(content) : content;

            } catch (e) {
                console.error(`Attempt with ${model} failed:`, e);
                // If it's a 429 that was caught as an error logic (though handled above), continue.
                // If it's a parsing error, that means the model worked but output bad JSON. 
                // We could retry with another model, but for now let's assume if 1 fails hard, we proceed to next if possible,
                // BUT usually we want to stop on logic errors. However, 429 is the main target.
                // Let's safe-guard: if it was a 429 continue, otherwise rethrow ? 
                // User asked SPECIFICALLY about 429.
                if (e.message.includes('429')) continue;

                // If we ran out of models, loop ends.
            }
        }
        throw new Error('All Free Models exhausted (Rate Limited or Failed).');
    }

    async _callGemini(prompt, systemPrompt, jsonMode) {
        // Basic Gemini implementation for fallback
        // Note: Gemini doesn't always support system prompts cleanly in the basic endpoint, 
        // wrapping it in the user prompt for simplicity.
        const fullPrompt = `${systemPrompt}\n\nUser: ${prompt}\n\n${jsonMode ? 'Output strictly valid JSON.' : ''}`;

        const url = `${this.baseUrl}?key=${this.apiKey}`;
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: [{ text: fullPrompt }] }],
                generationConfig: { response_mime_type: jsonMode ? "application/json" : "text/plain" }
            })
        });

        if (!response.ok) throw new Error(`Gemini API Error`);
        const json = await response.json();
        const text = json.candidates[0].content.parts[0].text;
        return jsonMode ? JSON.parse(text) : text;
    }
}
