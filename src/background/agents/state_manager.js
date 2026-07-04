import { BaseAgent } from './base_agent.js';

export class StateManagerAgent extends BaseAgent {
  constructor(llm) {
    super('STATE_ARCHITECT');
    this.llm = llm;
  }

  async execute(payload) {
    const { task, complexity, techStack } = payload;

    const prompt = `
      Task: ${task}
      Complexity: ${complexity}
      Tech Stack: ${techStack || 'React'}
      
      Determine the best state management approach for this stack.
      Examples:
      - React: UseState, Redux, Zustand, Context
      - Vue: Ref, Pinia, Vuex
      - Angular: Services, NgRx
      - Vanilla: Variables, PubSub, State Machine
      
      Return JSON:
      {
        "recommended_approach": "string",
        "reasoning": "string",
        "boilerplate_needed": boolean
      }
    `;

    const system = "You are a Software Architect specializing in Frontend Performance.";
    return this.createResult(await this.llm.generate(prompt, system, true));
  }
}
