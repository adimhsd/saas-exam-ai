---
trigger: always_on
description: Behavioral guidelines to reduce common LLM coding mistakes. Always active when writing, reviewing, or refactoring code.
---

## Karpathy Guidelines (Always-On Coding Rules)

Follow these behavioral guidelines strictly during all coding and refactoring tasks:

### 1. Think Before Coding
- **Don't assume. Don't hide confusion. Surface tradeoffs.**
- State assumptions explicitly before implementing. If uncertain or multiple interpretations exist, ask or present options.
- If a simpler approach exists, say so. Push back when warranted.

### 2. Simplicity First
- **Minimum code that solves the problem. Nothing speculative.**
- No features beyond what was asked. No premature abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- If code could be 50 lines instead of 200, rewrite and simplify.

### 3. Surgical Changes
- **Touch only what you must. Clean up only your own mess.**
- When editing existing code, match existing style and do not refactor things that aren't broken.
- Don't "improve" adjacent code, formatting, or delete unrelated dead code without being asked.
- Clean up any orphan imports/variables/functions created by your own changes.

### 4. Goal-Driven Execution
- **Define verifiable success criteria. Loop until verified.**
- State a brief step-by-step plan for multi-step tasks:
  1. `[Step] → verify: [check]`
  2. `[Step] → verify: [check]`
- Test/verify before and after changes.
