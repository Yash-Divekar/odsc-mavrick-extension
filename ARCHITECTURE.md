# Architecture Overview

Mavrick uses a **Serverless Swarm Architecture** running entirely within the Chrome Extension environment (Service Worker). It leverages **OpenRouter/Gemini** for intelligence and `Promise.all` for parallel execution.

## 🏗 High-Level Diagram

```mermaid
graph TD
    User[User (Popup)] -->|Task + URL + API Key| Orch[Orchestrator (Background)]
    
    subgraph "Phase 1: Planning"
        Orch -->|Analyze| Planner[Context Analyzer Agent]
        Planner -->|Strategy + Stack| Orch
    end
    
    subgraph "Phase 2: Discovery (Parallel)"
        Orch -->|Spawn| S1[Scanner 1]
        Orch -->|Spawn| S2[Scanner 2]
        Orch -->|Spawn| S3[Scanner 3]
        S1 & S2 & S3 -->|Cleaned Docs| Orch
    end
    
    subgraph "Phase 3: DevOps & Arch"
        Orch -->|Check Deps| Prereq[Prerequisite Agent]
        Orch -->|Decide State| State[State Manager Agent]
    end
    
    subgraph "Phase 4: Construction"
        Orch -->|Generate| Coder[Component Generator]
    end
    
    subgraph "Phase 5: Refinement (Parallel)"
        Coder --> Code
        Orch -->|Audit| A11y[Accessibility Agent]
        Orch -->|Audit| Sec[Security Agent]
        Orch -->|Audit| Perf[Performance Agent]
        Orch -->|Test| QA[Test Generator]
    end
    
    subgraph "Phase 6: Delivery"
        Code & A11y & Sec & Perf & QA --> Merger[Merger Agent]
        Merger -->|Final Artifact| User
    end
```

## 🧩 Component Breakdown

### 1. User Interface (Popup)
- **Role**: Simple input form (Task, URL, API Key).
- **Communication**: Sends asynchronous messages to background; polls `chrome.storage.local` for logs.

### 2. Orchestrator (`src/core/orchestrator.js`)
- **Role**: The "Main Loop".
- **Logic**:
  - Initializes LLM Client.
  - Manages the sequential phases (Plan -> Discover -> Build -> Refine).
  - Handles concurrent execution of agents using `Promise.all`.
  - Aggregates results in `LocalMemory`.

### 3. The Agent Swarm (`src/background/agents/*`)
Each agent extends `BaseAgent` and handles a specific domain:
- **Planner**: Determines *what* to build and *how* (Stack selection).
- **Scanner**: Intelligent DOM scraping (extracts only code/API sections).
- **Prereq**: Finds `npm/pip` commands.
- **Coder**: Writes the core implementation.
- **Auditors (A11y, Sec, Perf)**: specialized review bots.
- **QA**: Writing unit tests.

### 4. Memory (`src/utils/local_memory.js`)
- **Storage**: `chrome.storage.local`.
- **Data**:
  - `agentLogs`: Real-time execution logs.
  - `parsed_docs`: Cache of fetched pages to save tokens.
  - `context`: Shared state between agents.
