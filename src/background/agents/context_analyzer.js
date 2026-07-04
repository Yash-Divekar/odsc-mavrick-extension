import { BaseAgent } from './base_agent.js';

export class ContextAnalyzerAgent extends BaseAgent {
  constructor(llm) {
    super('PLANNER');
    this.llm = llm;
  }

  async execute(payload) {
    const { task, url } = payload;

    const prompt = `
      User Task: "${task}"
      Primary URL: "${url}"
      
      Analyze this task. Break it down into execution steps.
      Determine what documentation topics we need to scan.
      Determine the complexity (Low/Medium/High).
      
      Return JSON:
      {
        "complexity": "string",
        "tech_stack": "string (e.g. 'React + Tailwind', 'Python + Flask', 'Pure JS')",
        "search_strategies": [
           { "url": "string", "focus": "string" }
        ],
        "design_patterns": ["string"]
      }
    `;

    const system = "You are a Principal Software Architect. Your job is to analyze requirements and define the technology stack and execution plan.";
    return this.createResult(await this.llm.generate(prompt, system, true));
  }
}
