# Generic & Dynamic Agent System

This project implements a highly flexible, "Industry Standard" multi-agent architecture. Unlike rigid templates, this system uses **Context-Aware Intelligence** to adapt to any tech stack or project requirement.

## Why is it "Generic"?

1.  **Dynamic Tech Stack Detection**
    - The `ContextAnalyzer` doesn't assume React. It analyzes the task and *infers* the stack (e.g., Python/Flask, Vue/Pinia, Node/Express).
    - It passes this `techStack` context to all downstream agents.

2.  **Adaptive Component Generation**
    - The `ComponentGenerator` accepts a `techStack` parameter.
    - If the stack is "Python", it writes Python classes. If "React", it writes Functional Components.

3.  **Universal Prerequisite Resolution**
    - The `PrereqResolver` isn't hardcoded for `npm`. It asks the LLM to identify requirements *for the target stack*.
    - It can find `pip install`, `gem install`, or `cargo add` commands just as easily.

4.  **Agnostic Testing**
    - The `TestGenerator` writes tests in the framework best suited for the code (Jest, PyTest, JUnit), driven by the context.

## The Agent Swarm

-   **Planner (`ContextAnalyzer`)**: The architect that defines the roadmap and stack.
-   **Scanner (`DocScanner`)**: The researcher that efficiently learns from *any* documentation URL.
-   **Dependency (`PrereqResolver`)**: The DevOps engineer that ensures environment readiness.
-   **State (`StateManager`)**: The pattern expert (Redux vs. Context vs. Signals).
-   **Coder (`ComponentGenerator`)**: The implementation specialist.
-   **Auditor (`A11yAgent`)**: Ensure accessibility (WCAG) compliance.
-   **QA (`TestGenerator`)**: Writes comprehensive unit tests.
-   **Publisher (`Merger`)**: Formats the final deliverable.

## How to Use
Simply provide an **OpenRouter API Key** and a **Documentation URL**. The agents will handle the rest, whether you are building a React App, a Python Script, or a Rust Crate.
