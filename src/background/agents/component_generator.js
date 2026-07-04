import { BaseAgent } from './base_agent.js';

export class ComponentGeneratorAgent extends BaseAgent {
    constructor(llm) {
        super('CODER');
        this.llm = llm;
    }

    async execute(payload) {
        const { task, docs, prereqs, stateStrategy, techStack } = payload;

        // Construct a rich context prompt
        const prompt = `
      Task: ${task}
      Target Stack: ${techStack || 'React/Typescript'}
      
      Docs Context:
      ${docs.substring(0, 15000)}
      
      Requirements:
      - Dependencies: ${JSON.stringify(prereqs)}
      - State Strategy: ${JSON.stringify(stateStrategy)}
      - Follow industry best practices for ${techStack}.
      
      Output ONLY the code solution.
    `;

        const system = `You are an Expert Developer specialized in ${techStack || 'Modern Web Development'}.`;
        return this.createResult(await this.llm.generate(prompt, system, false));
    }
}
