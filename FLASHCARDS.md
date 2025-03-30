# 🃏 Testing Concepts Flashcards

> **Spaced repetition cards for mastering testing concepts**  
> Import these into Anki, Quizlet, or your preferred spaced repetition system

## 📋 Import Instructions

**For Anki**: Copy the relevant section and import as "Basic" card type with "|" separator  
**For Quizlet**: Use the Question | Answer format directly  
**Format**: `Question | Answer`

---

## 🧱 Foundation Concepts

**What is the main purpose of testing?** | Building confidence that your code will continue to work as it evolves, not just proving it works once

**What's the difference between code coverage and test quality?** | Coverage shows how much code was executed during tests; quality shows how well the code behavior is validated. 100% coverage ≠ good testing

**Name the three levels of the testing pyramid from bottom to top** | Unit Tests (many), Integration Tests (some), E2E Tests (few)

**What should you test: implementation details or behavior?** | Behavior - what the code does, not how it does it internally

**What is the "Given-When-Then" pattern?** | GIVEN some initial state, WHEN an action occurs, THEN verify the expected outcome

**What percentage of tests should focus on happy path vs edge cases?** | Approximately 80% happy path, 20% edge cases and error conditions

**What makes a function "pure" and easy to test?** | No side effects, same input always produces same output, doesn't modify external state

**What is dependency injection and why does it help testing?** | Passing dependencies as parameters instead of hard-coding them, allowing you to inject mocks during tests

---

## 🎭 Test Runner Architecture

**In our theater metaphor, what does the TestRunner represent?** | The director who orchestrates the entire show, managing scenes (suites) and actors (tests)

**What is the purpose of the describe() function?** | To register a test suite (scene) but not execute it yet - collection happens during the run phase

**What's the difference between beforeAll and beforeEach hooks?** | beforeAll runs once before all tests in a suite; beforeEach runs before every individual test

**What pattern does our TestRunner use for test collection?** | Registration pattern - collect all test definitions first, then execute them in a controlled way

**Why do we use "lazy evaluation" in test execution?** | We execute describe() functions during run() to register tests just-in-time, allowing dynamic test generation

**What happens when a test throws an error?** | The TestRunner catches it, increments the failed count, logs the error, but continues with other tests

**How does the TestRunner ensure test isolation?** | By running beforeEach/afterEach hooks around each test to reset state

**What exit code does the TestRunner return when tests fail?** | Non-zero (specifically 1) to signal failure to CI/CD systems; 0 means all tests passed

---

## ✅ Assertion System

**What's the difference between toBe() and toEqual()?** | toBe() uses strict equality (===) for primitives; toEqual() uses deep comparison for objects/arrays

**When should you use toBeTruthy() vs toBe(true)?** | toBeTruthy() for any "truthy" value (1, "hello", []); toBe(true) for exactly the boolean true

**What does the "not" property do in assertions?** | Returns a NegatedAssertion that flips the logic - expect(value).not.toBe(5) passes if value ≠ 5

**How do you test that a function throws an error?** | expect(() => functionCall()).toThrow() - pass a function, don't call it directly

**What's the difference between resolves and rejects for promises?** | resolves tests that a promise succeeds; rejects tests that a promise fails

**How do you test mock function calls?** | expect(mockFn).toHaveBeenCalled(), toHaveBeenCalledWith(args), toHaveBeenCalledTimes(n)

**What design pattern does the NegatedAssertion class implement?** | Decorator pattern - it wraps regular assertions and modifies their behavior

---

## 🎪 Mock System

**What's the mental model for mock functions?** | Versatile actors who can play any role, remember every performance, and follow different scripts

**What's the difference between a mock and a spy?** | Mock = fake function that replaces the real one; Spy = watches and records calls to the real function

**What information does a mock function's .mock property contain?** | calls (arguments for each call), results (return values), lastCall, invocationCallOrder

**When should you use mockReturnValue() vs mockImplementation()?** | mockReturnValue() for simple static values; mockImplementation() for custom logic/functions

**What does mockClear() do vs mockReset()?** | mockClear() removes call history but keeps implementation; mockReset() removes everything including implementation

**How do timer mocks work?** | Replace real setTimeout/setInterval with fake versions, then control time manually with advanceTimersByTime()

**Why can't you easily mock ESM modules?** | ESM imports are "baked in" at compile time, unlike CommonJS which loads modules dynamically at runtime

**What's the solution for ESM module mocking in our system?** | Use mockImport() function that checks for mocks first, then falls back to real imports

---

## 🏗️ Testing Pyramid

**Why are unit tests at the bottom of the pyramid?** | They're fast, reliable, isolated, and should make up the majority of your test suite

**What should integration tests focus on?** | How components work together - database + service, API contracts, component interactions

**What makes E2E tests expensive?** | They're slow (real browser), brittle (UI changes break them), and hard to debug

**What's the LEGO block analogy for the testing pyramid?** | Unit = individual blocks, Integration = how blocks connect, E2E = the entire castle

**How many E2E tests should you typically have?** | Few - only for critical user journeys that must work (login, purchase, signup)

**What question should you ask for unit tests?** | "Does this function do ONE thing correctly?"

**What question should you ask for integration tests?** | "Do these components work together?"

**What question should you ask for E2E tests?** | "Can users accomplish their goals?"

---

## 🚨 Testing Antipatterns

**Why is testing implementation details bad?** | Makes tests brittle - they break when you refactor code structure even if behavior stays the same

**Give an example of testing implementation vs behavior** | Bad: expect(wrapper.state('count')).toBe(1); Good: expect(screen.getByText('Count: 1')).toBeInTheDocument()

**What's wrong with testing CSS class selectors?** | Classes change frequently for styling; use semantic selectors like roles and labels instead

**What happens when you overmock everything?** | You end up testing mocks instead of real code, losing confidence in actual functionality

**Why are brittle selectors problematic?** | They break when UI changes, making tests maintenance-heavy and unreliable

**What's the "testing the framework" antipattern?** | Writing tests that verify React/Vue/etc. work instead of testing your business logic

**Why is 100% coverage a trap?** | You can hit all code paths with meaningless tests that don't validate actual scenarios

---

## 🎨 Frontend Testing

**What's the accessibility-first selector approach?** | Use getByRole(), getByLabelText(), getByText() to mirror how users interact with the UI

**When should you use data-testid selectors?** | For complex components, dynamic content, or when accessibility selectors aren't practical

**How should you test React hooks?** | Test them through components that use the hooks, not in isolation

**What's wrong with shallow rendering?** | Tests implementation details and doesn't test how components work in real DOM

**What should you prioritize: fast tests or realistic tests?** | Balance both - mostly realistic tests for confidence, some fast tests for quick feedback

**How do you test user interactions in React?** | Use fireEvent or userEvent to simulate clicks, typing, etc., then assert on the resulting UI changes

**What's the difference between queryBy and getBy selectors?** | getBy throws if element not found; queryBy returns null, useful for testing element absence

---

## ⚙️ Configuration & Setup

**What's a sensible coverage threshold for most projects?** | Around 70% for branches/functions/lines - not 100%!

**What should you exclude from coverage reports?** | Config files, stories, entry points, type definitions, test files themselves

**Why use maxWorkers: '50%' in Jest config?** | Prevents overwhelming CI/CD systems with too many parallel processes

**What's the difference between Jest and Vitest?** | Vitest is faster, has better defaults, uses native ES modules, built-in coverage

**When should you use jsdom vs node test environment?** | jsdom for testing React/DOM components; node for pure logic/API tests

**What should you mock in setupTests.js?** | Global browser APIs that don't exist in test environment (matchMedia, IntersectionObserver)

**How do you optimize E2E tests for CI?** | Disable videos, enable screenshots only on failure, use fewer workers in CI

**What's the benefit of Playwright over Cypress?** | Multi-browser testing, better performance, more stable selectors, native async/await

---

## 🧠 Testing Philosophy

**What mindset should you have when writing tests?** | "I need confidence in my code" not "I need 100% coverage"

**What's the difference between scenario coverage and code coverage?** | Scenario coverage tests meaningful user workflows; code coverage just measures executed lines

**When should you write tests: before or after coding?** | Ideally before (TDD) or during development, not as an afterthought

**What makes tests maintainable?** | They test behavior, use good selectors, have clear names, and make refactoring easier

**How do you balance test speed vs confidence?** | Write mostly realistic tests for confidence, some fast isolated tests for quick feedback

**What's the first rule of testing?** | Test behavior that users care about, not implementation details developers care about

**Why should tests "fail fast"?** | They should catch problems early in development, not hide them until production

**What makes a test valuable?** | It prevents bugs, documents expected behavior, and builds confidence in the codebase

---

## 🔧 Advanced Concepts

**What is "test pollution" and how do you prevent it?** | When one test affects another's results; prevent with proper cleanup in afterEach hooks

**How do you test async code properly?** | Use async/await, expect().resolves/rejects, waitFor(), or return promises from test functions

**What's the difference between mocking at boundaries vs everywhere?** | Mock external dependencies (APIs, databases); test real internal code for confidence

**How do you test error boundaries in React?** | Render components that throw errors inside the boundary and assert error UI appears

**What's snapshot testing and when is it useful?** | Captures component output and alerts on changes; good for preventing unintended UI changes

**How do you handle flaky tests?** | Identify root cause (timing, state pollution, external dependencies), fix deterministically

**What's the difference between unit and component tests?** | Unit tests focus on isolated functions; component tests include DOM rendering and interactions

**How do you test private methods?** | Don't - test the public interface that calls them; private method behavior should be tested through public API

---

## 💡 Pro Tips

**What's the best way to debug failing tests?** | Use console.log, debugger statements, --verbose flag, or test runner's debug mode

**How do you make test names descriptive?** | Use "should [expected behavior] when [condition]" pattern or Given-When-Then structure

**What's a good test file organization strategy?** | Group by feature, keep tests close to source code, use describe blocks for logical grouping

**How do you test edge cases efficiently?** | Use parameterized tests or test.each() to run same test with different inputs

**What's the benefit of test-driven development (TDD)?** | Forces you to think about API design, ensures testable code, provides immediate feedback

**How do you know if you have enough tests?** | When you feel confident making changes without breaking things, not when you hit coverage targets

**What's the best way to learn testing?** | Practice with real projects, break things intentionally, read others' test code, use spaced repetition 😉

**How do you convince teammates to write better tests?** | Show how good tests save debugging time and prevent production bugs; lead by example 