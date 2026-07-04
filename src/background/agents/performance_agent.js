import { BaseAgent } from './base_agent.js';

export class PerformanceAgent extends BaseAgent {
    constructor(llm) {
        super('PERF_OPTIMIZER');
        this.llm = llm;
    }

    async execute(payload) {
        const { code, techStack } = payload;

        const prompt = `
      Review this ${techStack} code for performance optimizations:
      ${code.substring(0, 10000)}
      
      Look for:
      - Expensive calculations that need memoization (useMemo/useCallback).
      - Potential unnecessary re-renders.
      - Large imports that could be lazy-loaded.
      - Inefficient loops or data structures.
      
      Return JSON:
      {
        "optimization_suggestions": ["string"],
        "estimated_impact": "Low|Medium|High"
      }
    `;

        const system = "You are a Frontend Performance Engineer.";
        return this.createResult(await this.llm.generate(prompt, system, true));
    }
}
