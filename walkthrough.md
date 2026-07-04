# Mavrick AI - Advanced Swarm Walkthrough

## Setup & Installation
1. **Unpack**: Open `chrome://extensions`, enable **Developer Mode**, and click **Load Unpacked**. Select the `Mavrick` folder.
2. **API Key**: You need an **OpenRouter API Key** (recommended) or a Gemini API Key.
   - Using OpenRouter gives access to the best models for free/cheap.
3. **Open the Extension**: Click the Mavrick icon.
4. **Enter Credentials**: Paste your API Key.

## How to Run a Task
1. **Target URL**: Enter a documentation URL.
   - Example: `https://ui.shadcn.com/docs/components/card`
2. **Task**: be specific.
   - Example: "Create a User Profile Card with an avatar, name, and 'Follow' button. Use local state for the button toggle."
3. **Deploy**: Click **Deploy Agents**.

## Watching the Swarm
Open the **Agent Activity** logs in the popup. You will see:
1. `[PLANNER]` analyzing your request and complexity.
2. `[SYSTEM]` spawning Scanners.
3. `[SCANNER]` fetching and reading the doc page (parallel).
4. `[DEPENDENCY_RESOLVER]` finding `npm install` commands.
5. `[STATE_ARCHITECT]` deciding between Redux/Context/State.
6. `[CODER]` generating the initial code.
7. `[A11Y_AUDITOR]` checking for accessibility issues.
8. `[TEST_ENGINEER]` writing unit tests.
9. `[MERGER]` producing the final package.

## The Result
The output will be a **Multi-File Code Block** containing:
- The Implementation (`Component.tsx`)
- The Tests (`Component.test.tsx`)
- Accessibility Notes
- Installation Commands

## Architecture Notes
- **Serverless**: Runs entirely in your browser background script.
- **Parallel**: Uses `Promise.all` for fast documentation scanning.
- **Modular**: Agents are decoupled and can be easily swapped.

## ❓ Troubleshooting
- **CORS Errors**: If you see "Error fetching", the documentation site might be blocking the extension. Try a different site or use the extension on a permissive URL.
- **API Errors**: Ensure your OpenRouter Key has credits.
