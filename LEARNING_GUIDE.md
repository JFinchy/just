# 🎓 Test Runner Learning Guide

> **Building a Jest-like test runner from scratch - A complete educational journey**

## 🧠 Core Concepts Overview

Think of a test runner like a **theater director** 🎭:
- **Director** = Test Runner (orchestrates everything)
- **Script** = Test Files (what needs to be performed)
- **Actors** = Functions being tested (the performers)
- **Props** = Mocks (fake objects that stand in for real ones)
- **Stage Manager** = Assertion Engine (checks if performances are correct)
- **Reviews** = Test Results (tells us how well it went)

## 🏗️ Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    🎭 Test Runner Theater                    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  📝 CLI (Entry Point)                                       │
│       │                                                     │
│       ▼                                                     │
│  🎬 TestRunner (Director)                                   │
│       │                                                     │
│       ├── 📋 Suite Management (organize scenes)             │
│       ├── ⏰ Hook Execution (prepare/cleanup)               │
│       └── 📊 Result Reporting (final reviews)              │
│                                                             │
│  🎯 Test Execution Flow:                                    │
│  ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐               │
│  │Setup│->│Before│->│Test │->│After│->│Report│              │
│  └─────┘  └─────┘  └─────┘  └─────┘  └─────┘               │
│                                                             │
│  🔍 Assertion Engine (Quality Control)                     │
│       │                                                     │
│       ├── ✅ Matchers (different types of checks)          │
│       ├── 🚫 Error Handling (when things go wrong)         │
│       └── 📝 Message Generation (helpful feedback)         │
│                                                             │
│  🎭 Mock System (Props Department)                         │
│       │                                                     │
│       ├── 🎪 Function Mocks (fake functions)               │
│       ├── 🕵️ Spies (watchers that track calls)             │
│       ├── 📦 Module Mocks (fake entire modules)            │
│       └── ⏰ Timer Mocks (control time itself!)            │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## 🔄 Test Execution Flow

### 🎬 Act 1: Setup Phase
```javascript
// 📍 File: src/core/TestRunner.mjs - run() method
1. 🔍 Discover test files
2. 📚 Load test suites  
3. 🎯 Initialize test environment
```

### 🎬 Act 2: Execution Phase
```javascript
// 📍 File: src/core/TestRunner.mjs - suite execution
For each test suite:
  1. 🏁 beforeAll hooks
  2. For each test:
     a. 🔄 beforeEach hooks
     b. 🎯 Run actual test
     c. ✅ Collect assertions
     d. 🧹 afterEach hooks
  3. 🏁 afterAll hooks
```

### 🎬 Act 3: Reporting Phase
```javascript
// 📍 File: src/core/TestRunner.mjs - result reporting
1. 📊 Aggregate results
2. 🎨 Format output with colors
3. 📈 Generate summary
4. 🚪 Exit with appropriate code
```

## 🎯 Component Deep Dive

### 🎬 TestRunner - The Director
> 📍 **Location**: `src/core/TestRunner.mjs`

**🧠 Mental Model**: Think of this as a movie director who:
- 📋 Keeps track of all scenes (test suites)
- 👥 Manages actors (test functions)
- ⏰ Controls timing (hooks)
- 📝 Takes notes on performance (results)

```javascript
// 🎭 Key Methods:
describe()    // 📝 Register a new scene (test suite)
it()          // 🎯 Register an actor's performance (test case)
beforeAll()   // 🏁 Setup before the show starts
run()         // 🎬 Action! Start the whole show
```

**🔍 How it works**:
1. **Collection Phase** 🗂️: Gathers all test definitions
2. **Execution Phase** ▶️: Runs tests in order with proper hooks
3. **Reporting Phase** 📊: Presents results with style

### ✅ Assertion Engine - The Critic
> 📍 **Location**: `src/core/Assertion.mjs`

**🧠 Mental Model**: Like a restaurant critic who:
- 🍽️ Examines each dish (value)
- 📏 Compares against expectations
- ⭐ Gives detailed reviews (pass/fail with messages)
- 📝 Writes helpful critiques (error messages)

```javascript
// 🎯 Core assertion patterns:
expect(actual).toBe(expected)           // 🎯 Exact match
expect(actual).toEqual(expected)        // 🔄 Deep comparison  
expect(mockFn).toHaveBeenCalled()      // 📞 Function was called
expect(promise).resolves.toBe(value)    // ⏰ Async success
```

**🌟 Special Features**:
- **Negation** 🚫: `expect().not.toBe()` - reverse logic
- **Async Support** ⏰: Handles promises gracefully
- **Rich Messages** 💬: Tells you exactly what went wrong

### 🎭 Mock System - The Props Department
> 📍 **Location**: `src/core/Mock.mjs`

**🧠 Mental Model**: Like a movie props department:
- 🎪 **Mock Functions**: Fake actors who can pretend to be anyone
- 🕵️ **Spies**: Hidden cameras that watch real actors
- 📦 **Module Mocks**: Entire fake movie sets
- ⏰ **Timer Mocks**: Control over time itself!

```javascript
// 🎪 Mock Function - A versatile actor
const mockActor = jest.fn()
mockActor.mockReturnValue("I'm pretending!")
mockActor("hello")
expect(mockActor).toHaveBeenCalledWith("hello") // 📹 We recorded it!

// 🕵️ Spy - Watch a real actor
const realActor = { perform: () => "real acting" }
const spy = jest.spyOn(realActor, 'perform')
realActor.perform() // 🎭 Real performance, but we're watching
expect(spy).toHaveBeenCalled() // 👀 Caught in the act!
```

## 🆚 ESM vs CommonJS - The Module Story

### 🏛️ CommonJS (The Old Theater)
```javascript
// 🏺 Traditional approach - like a live theater
const actor = require('./actor.js')     // 🎭 Actor enters stage
jest.mock('./actor.js', fakeActor)      // 🎪 Can replace on the fly
// ✅ Works because CommonJS is dynamic
```

### 🏢 ESM (The Modern Studio)
```javascript
// 🎬 Modern approach - like a movie production
import { actor } from './actor.mjs'     // 🎬 Pre-planned casting
jest.mock('./actor.mjs', fakeActor)     // ❌ Too late! Film already shot
// 🚫 ESM imports are "baked in" at compile time
```

### 🎯 Our Solution - The Casting Director
```javascript
// 🎯 Our clever workaround
jest.mock('./actor.mjs', fakeActor)     // 📋 Plan the casting first
const actor = await mockImport('./actor.mjs') // 🎭 Get the right actor
// ✅ Now we control who's on stage!
```

## 🔧 Implementation Patterns

### 🏗️ Builder Pattern in TestRunner
```javascript
// 🧱 Like building with LEGO blocks
describe("My Suite")        // 🟦 Blue foundation block
  .it("Test 1")            // 🟩 Green test block  
  .it("Test 2")            // 🟩 Another green test block
  .beforeEach(setup)       // 🟨 Yellow setup block
```

### 🎪 Factory Pattern in Mocks
```javascript
// 🏭 Mock factory produces different types
jest.fn()                          // 🤖 Basic robot actor
jest.fn().mockReturnValue(42)      // 🎯 Scripted actor (always says 42)
jest.fn().mockImplementation(fn)   // 🎭 Method actor (follows script)
```

### 🔍 Observer Pattern in Spies
```javascript
// 👁️ Spies watch and report everything
const spy = jest.spyOn(obj, 'method')
obj.method("secret")               // 🕵️ Spy records: "method called with 'secret'"
expect(spy).toHaveBeenCalledWith("secret") // 📝 Spy reports back
```

## 🎨 Advanced Concepts

### ⏰ Timer Mocking - Controlling Time
**🧠 Mental Model**: You become Doctor Who with a TARDIS 🚀
```javascript
jest.useFakeTimers()               // 🕰️ Freeze time
setTimeout(callback, 1000)         // ⏰ Set a 1-second timer
jest.advanceTimersByTime(1000)     // 🚀 Fast-forward 1 second
// ✅ Callback runs instantly!
```

### 🔄 Async Testing - Handling Promises
**🧠 Mental Model**: Like waiting for a pizza delivery 🍕
```javascript
// 🍕 Order pizza (create promise)
const pizzaPromise = orderPizza()

// ⏰ Wait for delivery and check if it's right
await expect(pizzaPromise).resolves.toBe("Delicious Pizza!")

// 🚫 Or expect delivery to fail
await expect(badPizzaPromise).rejects.toBe("Pizza burned!")
```

## 📚 Learning Exercises

### 🥇 Beginner Level
1. **Write a simple test** that checks if `1 + 1 = 2`
2. **Create a mock function** that always returns "Hello"
3. **Use beforeEach** to set up data before each test

### 🥈 Intermediate Level
1. **Spy on an object method** and verify it was called
2. **Mock a timer** and control time in your test
3. **Test async functions** with promises

### 🥉 Advanced Level
1. **Mock an entire module** using `mockImport`
2. **Create complex assertions** with custom matchers
3. **Build a test suite** with nested describes

## 🎯 Common Patterns & Gotchas

### ✅ Do This
```javascript
// 🎯 Mock before import (ESM)
jest.mock('./module.mjs', mockImpl)
const module = await mockImport('./module.mjs')

// 🧹 Clean up after each test
afterEach(() => {
  jest.clearAllMocks()
})

// 📝 Use descriptive test names
it('should calculate tax correctly for California residents')
```

### ❌ Avoid This
```javascript
// 🚫 Import before mock (ESM)
import { func } from './module.mjs'
jest.mock('./module.mjs', mockImpl) // Too late!

// 🚫 Forget to clean up mocks
// Tests can interfere with each other

// 🚫 Vague test names
it('should work') // Work how? What should work?
```

## 🔗 Code Navigation Map

| Feature | File | Key Methods | Purpose |
|---------|------|-------------|---------|
| 🎬 Test Orchestration | `TestRunner.mjs` | `run()`, `describe()`, `it()` | Controls test execution |
| ✅ Assertions | `Assertion.mjs` | `toBe()`, `toEqual()`, `toThrow()` | Validates expectations |
| 🎭 Function Mocking | `Mock.mjs` | `jest.fn()`, `spyOn()` | Creates fake functions |
| 📦 Module Mocking | `ModuleMock.mjs` | `mock()`, `getModule()` | Replaces entire modules |
| 🚀 Entry Point | `index.mjs` | exports | Main API surface |
| 💻 CLI Interface | `cli.mjs` | `main()` | Command-line runner |

## 🚀 Next Steps

After mastering this test runner, you could:
1. **Add more matchers** like `toBeCloseTo()` for floating-point numbers
2. **Implement test.skip and test.only** for conditional running
3. **Add snapshot testing** for UI component testing
4. **Build a watch mode** that reruns tests when files change
5. **Add code coverage** reporting

Remember: **The best way to learn is by doing!** 🚀 Try modifying the code, break things, fix them, and see how everything connects together.

## 📚 Additional Learning Resources

- **[Testing Philosophy & Best Practices](TESTING_PHILOSOPHY.md)** 🧠 - Deep dive into testing strategy, the testing pyramid, and how to think about testing in real projects
- **[Code Navigation Guide](CODE_GUIDE.md)** 🗺️ - Your GPS for exploring this codebase with quick reference tables and flow diagrams
- **[Testing Flashcards](FLASHCARDS.md)** 🃏 - Spaced repetition cards for mastering testing concepts (perfect for Anki/Quizlet)
- **[Testing Mastery Quiz](TESTING_QUIZ.md)** 🧪 - Comprehensive quiz to test your understanding (42 questions, 3 difficulty levels)

---

*Happy Testing!* 🎉 