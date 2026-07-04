import { BaseAgent } from './base_agent.js';

export class A11yAgent extends BaseAgent {
    constructor(llm) {
        super('A11Y_AUDITOR');
        this.llm = llm;
    }

    async execute(payload) {
        const { code } = payload;

        const prompt = `
      Review this code for WCAG 2.1 AA compliance:
      ${code.substring(0, 10000)}
      
      Check for:
      - Semantic HTML
      - ARIA labels where needed
      - Keyboard navigation (tabIndex, keydown handlers)
      - Color contrast (if inline styles used)
      
      Return JSON:
      {
        "issues_found": ["list string"],
        "suggested_fixes": "string (code snippet or explanation)"
      }
    `;

        const system = "You are an Accessibility Expert.";
        return this.createResult(await this.llm.generate(prompt, system, true));
    }
}
