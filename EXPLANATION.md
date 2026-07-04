# Technical Explanation

## 1. Agent Workflow (The "Swarm" Pattern)

Mavrick moves away from a linear "Chain of Thought" to a **Parallelized Stage-Based Workflow**.

1.  **Initialization**: User inputs a Task + URL. API Key is loaded.
2.  **Stage 1: Intelligence Gathering (The Planner)**
    *   `ContextAnalyzer` reads the prompt and URL.
    *   It infers the likely **Tech Stack** (e.g., React vs Vue) and **Complexity**.
    *   It outputs a list of `SearchStrategies` (URLs to visit).
3.  **Stage 2: Parallel Discovery**
    *   The Orchestrator spawns $N$ `DocScanner` agents simultaneously.
    *   Each scanner fetches its target URL and uses the LLM to extract *only* relevant code/API details (Semantic Extraction).
4.  **Stage 3: Architectural Decisions**
    *   `PrereqResolver` scans combined docs for dependencies based on the inferred tech stack.
    *   `StateManager` recommends a state pattern (Local vs Global) based on complexity.
5.  **Stage 4: Construction**
    *   `ComponentGenerator` synthesizes the Code using context from Plan + Docs + Deps + State.
6.  **Stage 5: Parallel Refinement**
    *   Four specialized agents analyze the generated code concurrently:
        *   `A11yAgent` (Accessiblility)
        *   `SecurityAgent` (Vulnerabilities)
        *   `PerformanceAgent` (Optimization)
        *   `TestGenerator` (Unit Tests)
7.  **Stage 6: Delivery**
    *   `MergerAgent` compiles the Code, Tests, and Reports into a final artifact.

## 2. Key Modules

-   **Orchestrator** (`src/core/orchestrator.js`): The event loop that manages the Promise chains.
-   **Agent Base** (`src/background/agents/base_agent.js`): Standard interface for all agents.
-   **LLM Client** (`src/core/llm_client.js`): A robust wrapper for OpenRouter/Gemini that enforces JSON output modes for non-chat agents.

## 3. Tool Integration

-   **OpenRouter / Google Gemini API**:
    -   Used for all cognitive tasks.
    -   **JSON Mode** is heavily used for the Planner, Prereq, and Auditor agents to ensure deterministic programmatic handling.
-   **Fetch API**:
    -   Used for retrieving documentation pages (mocked via direct fetch, subject to CORS).

## 4. Observability

-   **Real-time Logs**:
    -   The Orchestrator pushes logs to `chrome.storage.local`.
    -   The Popup polls this storage every 1s to show a "Terminal-like" feed of the swarm's activity (e.g., `[PLANNER] Strategy Defined`, `[SCANNER] Fetched 15kb`).

## 5. Known Limitations

-   **CORS Restrictions**: Since this runs in a browser extension (MVP), fetching documentation from some domains might be blocked by CORS policies.
    -   *Mitigation*: In a production version, we would use a proxy server or the `chrome.scripting` API to read the active tab.
-   **Context Window**: Extremely large documentation pages might be truncated before being sent to the LLM.
-   **Rate Limits**: Parallel execution spawns multiple LLM calls instantly. This might hit rate limits on free API tiers.
