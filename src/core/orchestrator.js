import { ContextAnalyzerAgent } from '../background/agents/context_analyzer.js';
import { DocScannerAgent } from '../background/agents/doc_scanner.js';
import { PrerequisiteResolverAgent } from '../background/agents/prereq_resolver.js';
import { ComponentGeneratorAgent } from '../background/agents/component_generator.js';
import { StateManagerAgent } from '../background/agents/state_manager.js';
import { SecurityAgent } from '../background/agents/security_agent.js';
import { PerformanceAgent } from '../background/agents/performance_agent.js';
import { A11yAgent } from '../background/agents/a11y_agent.js';
import { TestGeneratorAgent } from '../background/agents/test_generator.js';
import { MergerAgent } from '../background/agents/merger.js';
import { LocalMemory } from '../utils/local_memory.js';
import { LLMClient } from './llm_client.js';

export class Orchestrator {
    constructor() {
        this.memory = new LocalMemory();
        this.llmKey = null;
    }

    async initialize(model) {
        this.llmKey = await this.memory.getApiKey();
        if (!this.llmKey) throw new Error('API Key missing');
        this.llm = new LLMClient(this.llmKey, 'openrouter', model);
    }

    async run(task, initialUrl, model) {
        await this.initialize(model);
        await this.log('SYSTEM', `Orchestrator initialized. Using model: ${model || 'default'}`);

        // 1. Planning Phase
        const analyzer = new ContextAnalyzerAgent(this.llm);
        const plan = await this.executeAgent(analyzer, { task, url: initialUrl });
        await this.log('PLANNER', `Strategy: ${JSON.stringify(plan)}`);

        // 2. Discovery Phase (Parallel)
        const scanners = plan.data.search_strategies.map(async (strategy) => {
            const scanner = new DocScannerAgent(this.llm);
            return this.executeAgent(scanner, { url: strategy.url, focus: strategy.focus });
        });

        // Execute all scanners concurrently
        const scanResults = await Promise.all(scanners);
        const combinedDocs = scanResults.map(r => r.data).join('\n\n');
        await this.log('SYSTEM', `Scanned ${scanResults.length} resources.`);

        // 3. Prerequisite Phase
        const prereqAgent = new PrerequisiteResolverAgent(this.llm);
        const prereqs = await this.executeAgent(prereqAgent, {
            docs: combinedDocs,
            techStack: plan.data.tech_stack
        });
        await this.log('PREREQ', `Identified dependencies: ${JSON.stringify(prereqs.data)}`);

        // 4. Coding Phase
        // Decide State Strategy first
        const stateAgent = new StateManagerAgent(this.llm);
        const stateStrategy = await this.executeAgent(stateAgent, { task, complexity: plan.data.complexity, techStack: plan.data.tech_stack });

        const genAgent = new ComponentGeneratorAgent(this.llm);
        const codeResult = await this.executeAgent(genAgent, {
            task,
            docs: combinedDocs,
            prereqs: prereqs.data,
            stateStrategy: stateStrategy.data,
            techStack: plan.data.tech_stack
        });

        // 5. Refinement Phase (Parallel)
        const code = codeResult.data;

        const [a11yResult, testResult, securityResult, perfResult] = await Promise.all([
            this.executeAgent(new A11yAgent(this.llm), { code }),
            this.executeAgent(new TestGeneratorAgent(this.llm), { code, task, techStack: plan.data.tech_stack }),
            this.executeAgent(new SecurityAgent(this.llm), { code, techStack: plan.data.tech_stack }),
            this.executeAgent(new PerformanceAgent(this.llm), { code, techStack: plan.data.tech_stack })
        ]);

        // 6. Merge Phase
        const merger = new MergerAgent(this.llm);
        const finalOutput = await this.executeAgent(merger, {
            componentCode: code,
            a11y_improvements: a11yResult.data,
            security_audit: securityResult.data,
            performance_tips: perfResult.data,
            tests: testResult.data,
            techStack: plan.data.tech_stack
        });

        await this.memory.saveFinalResult(finalOutput.data);
        await this.log('SYSTEM', 'Workflow Complete.');
        return finalOutput.data;
    }

    async executeAgent(agent, payload) {
        await this.log(agent.name, 'Running...');
        try {
            const result = await agent.execute(payload);
            await this.log(agent.name, 'Done.');
            return result;
        } catch (e) {
            await this.log(agent.name, `Failed: ${e.message}`);
            throw e;
        }
    }

    async log(agentName, message) {
        await this.memory.addLog(agentName, message);
    }
}
