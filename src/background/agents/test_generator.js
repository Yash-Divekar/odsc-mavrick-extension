import { BaseAgent } from './base_agent.js';

export class TestGeneratorAgent extends BaseAgent {
    constructor(llm) {
        super('TEST_ENGINEER');
        this.llm = llm;
    }

    async execute(payload) {
        const { code, task, techStack } = payload;

        const prompt = `
      Write a unit test file for this component/module based on the stack: ${techStack}.
      Code to test:
      ${code.substring(0, 10000)}
      
      Requirements:
      - Use standard testing libraries for ${techStack} (e.g. Vitest/Jest for React, PyTest for Python).
      - Cover Rendering/Execution.
      - Cover primary user interactions or logic paths.
      
      Output code only.
    `;

        const system = "You are a QA Engineer aiming for 100% coverage.";
        return this.createResult(await this.llm.generate(prompt, system, false));
    }
}
