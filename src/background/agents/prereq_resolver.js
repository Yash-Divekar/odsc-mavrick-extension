import { BaseAgent } from './base_agent.js';

export class PrerequisiteResolverAgent extends BaseAgent {
  constructor(llm) {
    super('DEPENDENCY_RESOLVER');
    this.llm = llm;
  }

  async execute(payload) {
    const { docs, techStack } = payload;

    const prompt = `
      Review this documentation:
      ${docs.substring(0, 10000)}
      
      Identify requirements for a ${techStack || 'JavaScript'} project:
      1. Installation commands (e.g. npm install, pip install, gem install)
      2. Required peer dependencies
      3. Import/Include statements that imply external libs
      
      Return JSON:
      {
        "install_commands": [],
        "imports": [],
        "config_changes": "string (e.g. 'add plugin to tailwind.config.js')"
      }
    `;

    const system = "You are a DevOps Engineer checking for build requirements.";
    return this.createResult(await this.llm.generate(prompt, system, true));
  }
}
