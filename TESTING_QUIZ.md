# 🧪 Testing Mastery Quiz

> **Test your understanding of testing concepts and best practices**

## 📋 Instructions

- **Time Limit**: 45 minutes (optional)
- **Question Types**: Multiple Choice, True/False, Short Answer
- **Scoring**: 
  - Multiple Choice: 2 points each
  - True/False: 1 point each  
  - Short Answer: 3-5 points each
- **Passing Score**: 70% (84+ points out of 120 total)
- **Open Book**: Feel free to reference the learning materials!

---

## 🟢 Level 1: Foundation (30 points)

### Multiple Choice (2 points each)

**1. What is the primary purpose of writing tests?**
```
a) To achieve 100% code coverage
b) To build confidence that code will continue working as it evolves
c) To satisfy project requirements
d) To slow down development intentionally
```

**2. In the testing pyramid, which type of test should you have the MOST of?**
```
a) End-to-End tests
b) Integration tests  
c) Unit tests
d) Manual tests
```

**3. What does the `toBe()` assertion method check for?**
```
a) Deep equality of objects
b) Strict equality (===) 
c) Type coercion equality (==)
d) Approximate equality
```

**4. Which hook runs once before ALL tests in a suite?**
```
a) beforeEach
b) afterEach
c) beforeAll
d) afterAll
```

**5. What's the difference between a mock and a spy?**
```
a) There is no difference
b) Mock replaces the real function, spy watches the real function
c) Spy replaces the real function, mock watches the real function  
d) Mocks are for async code, spies are for sync code
```

### True/False (1 point each)

**6. T/F: 100% code coverage guarantees that your code is well-tested.**

**7. T/F: You should test implementation details to ensure your code works correctly.**

**8. T/F: `expect(mockFn).not.toHaveBeenCalled()` passes when the mock function was never called.**

**9. T/F: ESM modules are easier to mock than CommonJS modules.**

**10. T/F: E2E tests should make up the majority of your test suite.**

### Short Answer (3 points each)

**11. Explain the "Given-When-Then" pattern and give a simple example.**

**12. What are three characteristics that make a function "pure" and easy to test?**

---

## 🟡 Level 2: Intermediate (40 points)

### Multiple Choice (2 points each)

**13. In our theater metaphor, what does the TestRunner represent?**
```
a) An actor performing a role
b) The stage where tests happen
c) The director orchestrating the entire show
d) The audience watching the performance
```

**14. What design pattern does the NegatedAssertion class implement?**
```
a) Factory Pattern
b) Observer Pattern  
c) Decorator Pattern
d) Builder Pattern
```

**15. Which assertion would you use to test that a promise resolves successfully?**
```
a) expect(promise).toBe(resolved)
b) expect(promise).resolves.toBe(value)
c) expect(promise).toResolve(value)
d) expect(promise).toEqual(Promise.resolve(value))
```

**16. What's the recommended balance between happy path and edge case testing?**
```
a) 50% happy path, 50% edge cases
b) 60% happy path, 40% edge cases
c) 80% happy path, 20% edge cases
d) 90% happy path, 10% edge cases
```

**17. In React Testing Library, which selector approach is most recommended?**
```
a) CSS class selectors
b) ID selectors
c) Accessibility-first selectors (roles, labels)
d) data-testid only
```

**18. What's the main problem with testing implementation details?**
```
a) It makes tests run slower
b) It makes tests brittle and likely to break during refactoring
c) It reduces code coverage
d) It requires more mocking
```

### True/False (1 point each)

**19. T/F: mockClear() removes both call history and implementation from a mock.**

**20. T/F: Integration tests should focus on how different components work together.**

**21. T/F: You should mock every external dependency in unit tests.**

**22. T/F: Timer mocks work by replacing real setTimeout/setInterval functions.**

**23. T/F: The registration pattern means tests are executed immediately when describe() is called.**

### Short Answer (4 points each)

**24. Explain why "scenario coverage" is better than just focusing on "code coverage" with an example.**

**25. Describe three testing antipatterns and why they're problematic.**

**26. What are the trade-offs between using data-testid selectors vs accessibility-first selectors in frontend testing?**

---

## 🔴 Level 3: Advanced (35 points)

### Multiple Choice (2 points each)

**27. What is "test pollution" and how do you prevent it?**
```
a) When tests are too slow; fix with better hardware
b) When one test affects another's results; fix with proper cleanup
c) When tests have too much coverage; fix by removing tests
d) When tests are hard to read; fix with better naming
```

**28. In our custom test runner, why do we use "lazy evaluation" for test execution?**
```
a) To make tests run faster
b) To save memory
c) To allow dynamic test generation and just-in-time registration
d) To prevent infinite loops
```

**29. What's the main limitation of ESM modules that makes mocking difficult?**
```
a) They're too slow to load
b) They can't be minified
c) Imports are "baked in" at compile time
d) They don't support async/await
```

**30. What should be your coverage threshold for most projects?**
```
a) 100% for all metrics
b) Around 70% for branches/functions/lines
c) 50% is enough
d) Coverage doesn't matter
```

**31. How should you test React hooks?**
```
a) Test them in isolation using a testing library
b) Test them through components that use the hooks
c) Don't test hooks, only components
d) Use shallow rendering for hooks
```

### True/False (1 point each)

**32. T/F: You should mock internal modules of your application to improve test isolation.**

**33. T/F: Shallow rendering in React testing provides more confidence than full rendering.**

**34. T/F: The MockTimers class allows you to control time by replacing global timer functions.**

**35. T/F: Private methods should be tested directly to ensure complete coverage.**

**36. T/F: Flaky tests are usually caused by timing issues or test pollution.**

### Short Answer (5 points each)

**37. Explain the concept of "dependency injection" and how it makes code more testable. Provide a before/after code example.**

**38. Describe the execution flow of our custom TestRunner from test discovery to final reporting.**

**39. You're reviewing a test that has 100% coverage but keeps breaking when the UI changes. Diagnose the likely problems and suggest improvements.**

---

## 🎯 Bonus Questions (15 points)

### Application & Analysis (5 points each)

**40. Code Review Challenge:**
```javascript
// What's wrong with this test?
test('user component works', () => {
  const wrapper = mount(<UserProfile />);
  expect(wrapper.find('.user-name').text()).toBe('John Doe');
  expect(wrapper.state('isLoading')).toBe(false);
  wrapper.instance().handleClick();
  expect(wrapper.state('showDetails')).toBe(true);
});
```
**Identify at least 3 problems and suggest improvements.**

**41. Architecture Decision:**
**You're building a payment processing system. Design a testing strategy that includes unit, integration, and E2E tests. What would you test at each level and why?**

**42. Debugging Scenario:**
**Your test suite is flaky - sometimes tests pass, sometimes they fail with no code changes. The failures seem random and involve async operations and user interactions. What are the likely causes and how would you fix them?**

---

## 📝 Answer Key

### Level 1: Foundation

1. **b** - Building confidence that code will continue working as it evolves
2. **c** - Unit tests (form the foundation of the pyramid)
3. **b** - Strict equality (===)
4. **c** - beforeAll
5. **b** - Mock replaces the real function, spy watches the real function

6. **False** - Coverage shows execution, not quality of testing
7. **False** - Test behavior, not implementation details
8. **True** - `not` negates the assertion
9. **False** - ESM modules are harder to mock due to compile-time imports
10. **False** - Unit tests should be the majority

11. **Sample Answer:** GIVEN some initial state, WHEN an action occurs, THEN verify expected outcome. Example: GIVEN a shopping cart with items, WHEN I calculate total, THEN it should sum correctly.

12. **Sample Answer:** No side effects, deterministic output (same input = same output), doesn't modify external state/variables.

### Level 2: Intermediate

13. **c** - The director orchestrating the entire show
14. **c** - Decorator Pattern
15. **b** - expect(promise).resolves.toBe(value)
16. **c** - 80% happy path, 20% edge cases
17. **c** - Accessibility-first selectors
18. **b** - Makes tests brittle and likely to break during refactoring

19. **False** - mockClear() only removes call history, not implementation
20. **True** - Integration tests focus on component interactions
21. **False** - Mock at boundaries, not internal dependencies
22. **True** - Timer mocks replace global timer functions
23. **False** - Tests are registered during describe(), executed during run()

24. **Sample Answer:** Scenario coverage tests meaningful workflows vs just executing code. Example: Testing tax calculation with various income levels and states vs just hitting both branches once.

25. **Sample Answer:** Testing implementation details (brittle), overmocking (testing mocks not code), testing CSS classes (UI-coupled).

26. **Sample Answer:** data-testid is stable but adds markup; accessibility selectors mirror user experience but can be less stable for complex components.

### Level 3: Advanced

27. **b** - When one test affects another's results; fix with proper cleanup
28. **c** - To allow dynamic test generation and just-in-time registration
29. **c** - Imports are "baked in" at compile time
30. **b** - Around 70% for branches/functions/lines
31. **b** - Test them through components that use the hooks

32. **False** - Mock at boundaries, test real internal code
33. **False** - Full rendering provides more confidence
34. **True** - MockTimers replaces global timer functions
35. **False** - Test private methods through public interface
36. **True** - Common causes of flaky tests

37. **Sample Answer:** Passing dependencies as parameters instead of hard-coding. Before: `new EmailService()` inside constructor. After: Accept emailService as parameter, can inject mock.

38. **Sample Answer:** Discover test files → Load modules → Execute describe() to register tests → Run beforeAll → For each test: beforeEach, test execution, afterEach → afterAll → Report results.

39. **Sample Answer:** Likely testing implementation (CSS classes), brittle selectors, testing internal state. Fix: Test user behavior, use semantic selectors, focus on outcomes not internals.

### Bonus Questions

40. **Problems:** Testing CSS classes (brittle), testing internal state, testing implementation details. **Fixes:** Use semantic selectors, test user interactions, verify visible outcomes.

41. **Sample Answer:** 
- **Unit:** Pure payment calculation functions, validation logic
- **Integration:** Payment service + gateway, database + email notifications  
- **E2E:** Complete purchase flow from cart to confirmation

42. **Sample Answer:** Likely causes: Race conditions, test pollution, shared state, timing dependencies. Fixes: Proper async/await, cleanup hooks, test isolation, deterministic mocks.

---

## 📊 Scoring Guide

- **🟢 Beginner (60-69%)**: Review foundation concepts, focus on testing basics
- **🟡 Intermediate (70-79%)**: Good foundation, work on practical application
- **🟠 Advanced (80-89%)**: Strong understanding, practice complex scenarios  
- **🔥 Expert (90%+)**: Excellent! Ready to mentor others and tackle advanced testing challenges

---

## 🎯 What's Next?

Based on your score:

**< 70%**: Review the [Testing Philosophy](TESTING_PHILOSOPHY.md) and practice with the [Flashcards](FLASHCARDS.md)

**70-85%**: Dive deeper into the [Code Guide](CODE_GUIDE.md) and try building your own test features

**85%+**: You're ready to lead testing initiatives! Consider exploring advanced topics like property-based testing, mutation testing, or test automation strategies.

---

*Remember: Testing is a skill that improves with practice. The goal isn't perfection, it's building confidence in your code!* 🚀 