import { BaseAgent } from './base_agent.js';

export class SecurityAgent extends BaseAgent {
    constructor(llm) {
        super('SECURITY_AUDITOR');
        this.llm = llm;
    }

    async execute(payload) {
        const { code, techStack } = payload;

        // Skip if not relevant (simple heuristic or ask LLM)
        // For now, always run as a "Safety Check"

        const prompt = `
      Review this ${techStack} component code for security vulnerabilities:
      ${code.substring(0, 10000)}
      
      Check for:
      - XSS (Cross-Site Scripting) risks (e.g. dangerouslySetInnerHTML).
      - Insecure direct object references.
      - Exposed sensitive keys/secrets.
      - Input validation gaps (missing prop validation or form sanitization).
      
      Return JSON:
      {
        "vulnerabilities": ["muli-line string description"],
        "severity": "Low|Medium|High",
        "suggested_fixes": "string"
      }
    `;

        const system = "You are a Cyber Security Engineer specialized in AppSec.";
        return this.createResult(await this.llm.generate(prompt, system, true));
    }
}
