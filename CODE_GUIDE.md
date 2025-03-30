# 🗺️ Code Navigation Guide

> **Your GPS for exploring the test runner codebase**

## 🏗️ Project Structure

```
src/
├── 🚀 index.mjs              # Main API - Your starting point
├── 💻 cli.mjs               # Command line interface  
└── core/
    ├── 🎬 TestRunner.mjs    # The director orchestrating everything
    ├── ✅ Assertion.mjs     # The critic evaluating performances  
    ├── 🎭 Mock.mjs          # The props department (mocks, spies, timers)
    └── 📦 ModuleMock.mjs    # ESM module replacement system
```

## 🎯 Quick Reference by Feature

### 🎬 Test Orchestration
| What You Want | Where to Look | Key Method | Line # |
|---------------|---------------|------------|---------|
| Run all tests | `TestRunner.mjs` | [`run()`](src/core/TestRunner.mjs#L126) | 126-200 |
| Create test suite | `TestRunner.mjs` | [`describe()`](src/core/TestRunner.mjs#L31) | 31-36 |
| Add test case | `TestRunner.mjs` | [`it()`](src/core/TestRunner.mjs#L45) | 45-54 |
| Setup hooks | `TestRunner.mjs` | [`beforeAll()`](src/core/TestRunner.mjs#L62) | 62-110 |

### ✅ Assertions & Expectations
| What You Want | Where to Look | Key Method | Line # |
|---------------|---------------|------------|---------|
| Basic equality | `Assertion.mjs` | [`toBe()`](src/core/Assertion.mjs#L27) | 27-36 |
| Deep comparison | `Assertion.mjs` | [`toEqual()`](src/core/Assertion.mjs#L47) | 47-58 |
| Mock verification | `Assertion.mjs` | [`toBeCalled()`](src/core/Assertion.mjs#L139) | 139-149 |
| Async testing | `Assertion.mjs` | [`resolves()`](src/core/Assertion.mjs#L213) | 213-230 |
| Error checking | `Assertion.mjs` | [`toThrow()`](src/core/Assertion.mjs#L188) | 188-210 |

### 🎭 Mocking & Spying
| What You Want | Where to Look | Key Method | Line # |
|---------------|---------------|------------|---------|
| Create mock function | `Mock.mjs` | [`jest.fn()`](src/Mock.mjs#L54) | 54-85 |
| Spy on methods | `Mock.mjs` | [`spyOn()`](src/Mock.mjs#L176) | 176-200 |
| Control timers | `Mock.mjs` | [`MockTimers`](src/Mock.mjs#L240) | 240-380 |
| Mock modules | `ModuleMock.mjs` | [`mock()`](src/core/ModuleMock.mjs#L18) | 18-30 |

## 🔄 Execution Flow Deep Dive

### 1. 🚀 Entry Point (`cli.mjs`)
```javascript
// 📍 Line 58: main() function
async function main() {
  // 🔍 Discover test files
  // 📚 Import test modules  
  // 🎬 Start the test runner
}
```

### 2. 🎭 Test Collection Phase
```javascript
// 📍 TestRunner.mjs Line 143: Collection happens here
suite.fn(); // This executes describe() which calls it() to register tests
```

**🧠 Mental Model**: Like a rehearsal where actors show up and get their parts assigned

### 3. 🎯 Test Execution Phase  
```javascript
// 📍 TestRunner.mjs Line 149-184: The main show
for (const test of suite.tests) {
  // 🎭 beforeEach
  // 🎯 Run test (this is where assertions happen)
  // 🧹 afterEach
}
```

**🧠 Mental Model**: Like the actual performance where each actor does their scene

### 4. ✅ Assertion Evaluation
```javascript
// 📍 Assertion.mjs Line 27: Where pass/fail decisions are made
if (this.value !== expected) {
  throw new Error(`Expected ${this.value} to be ${expected}`);
}
```

**🧠 Mental Model**: Like a critic deciding if the performance was good or bad

## 🎨 Design Patterns Used

### 🏗️ Builder Pattern
**Location**: `TestRunner.mjs` - Test suite construction  
**How**: Tests are built up incrementally through `describe()` and `it()` calls
```javascript
describe("Math") 
  .it("adds numbers")
  .it("subtracts numbers")
```

### 🏭 Factory Pattern  
**Location**: `Mock.mjs` - Mock creation  
**How**: `jest.fn()` creates different types of mocks based on parameters
```javascript
jest.fn()                    // Basic mock
jest.fn().mockReturnValue(5) // Scripted mock
```

### 🔍 Observer Pattern
**Location**: `Mock.mjs` - Spy functionality  
**How**: Spies watch and record function calls without changing behavior
```javascript
const spy = jest.spyOn(obj, 'method')
// Spy observes and records all calls to obj.method()
```

### 🎭 Decorator Pattern
**Location**: `Assertion.mjs` - Negation (`not`)  
**How**: `NegatedAssertion` wraps regular assertions and flips their logic
```javascript
expect(value).not.toBe(5) // Decorates toBe() with negation
```

## 🧩 How Components Connect

```mermaid
graph TD
    CLI[🚀 CLI] --> TR[🎬 TestRunner]
    TR --> TS[📝 Test Suites]
    TS --> T[🎯 Individual Tests]
    T --> A[✅ Assertions]
    T --> M[🎭 Mocks]
    A --> E[💥 Errors/Success]
    M --> C[📹 Call Tracking]
```

### 🔗 Data Flow
1. **CLI** discovers test files and imports them
2. **Test files** call `describe()` and `it()` to register with **TestRunner**
3. **TestRunner** executes tests which make **Assertions**
4. **Assertions** either pass (return) or fail (throw errors)
5. **TestRunner** catches errors and tracks pass/fail counts

## 🎯 Key Learning Points

### 🧠 Why This Architecture?
1. **Separation of Concerns**: Each file has one clear responsibility
2. **Extensibility**: Easy to add new assertion types or mock features
3. **Testability**: Each component can be tested independently
4. **Jest Compatibility**: Familiar API for easy adoption

### 🎭 The Mock Magic
```javascript
// 📍 Mock.mjs Line 54-85: The core mock function
const mockFn = (...args) => {
  // 📹 Record the call
  this.mock.calls.push({ args, timestamp: Date.now() });
  
  // 🎬 Execute the script (if any)
  if (this.implementation) {
    return this.implementation(...args);
  }
};
```

**🎯 Key Insight**: Mocks are just functions that record what happens to them!

### ⏰ Timer Control Secrets
```javascript
// 📍 Mock.mjs Line 295: Time manipulation
advanceTimersByTime(ms) {
  this.now += ms;      // 🚀 Jump forward in time
  this.runTimers();    // 🏃 Execute overdue timers
}
```

**🎯 Key Insight**: We don't wait for real time - we simulate it!

### 🔄 ESM Module Challenges
```javascript
// 📍 ModuleMock.mjs Line 32: Why we need mockImport()
async getModule(moduleName) {
  if (this.mocks.has(moduleName)) {
    return this.mocks.get(moduleName);  // Return fake
  }
  return await import(moduleName);      // Return real
}
```

**🎯 Key Insight**: ESM imports are "baked in" at compile time, so we need runtime workarounds!

## 🛠️ Debugging Tips

### 🐛 When Tests Fail
1. **Check Line Numbers**: Error messages show exactly where assertions failed
2. **Mock Call History**: Use `mockFn.mock.calls` to see what really happened  
3. **Timer State**: Use `jest.runAllTimers()` if async tests hang

### 🔍 Common Issues
| Problem | Where to Look | Solution |
|---------|---------------|----------|
| "describe not defined" | Import statements | Add to import list |
| "toBeCalled not working" | Mock creation | Ensure using `jest.fn()` |
| "Timer tests flaky" | Timer mocking | Use `jest.useFakeTimers()` |
| "Module mock not working" | Import order | Use `mockImport()` instead |

## 🚀 Extension Points

Want to add features? Here's where to start:

### 🎯 New Assertion Types
**File**: `Assertion.mjs`  
**Pattern**: Copy existing method, change logic
```javascript
toBeCloseTo(expected, precision = 2) {
  // Your logic here
}
```

### 🎭 New Mock Features  
**File**: `Mock.mjs`  
**Pattern**: Add method to `getMockFn()` return object
```javascript
mockFn.mockImplementationOnce = // Your feature
```

### 🎬 New Test Runner Features
**File**: `TestRunner.mjs`  
**Pattern**: Add to class, bind in constructor
```javascript
skip(name, fn) {
  // Skip test implementation
}
```

---

**🎓 Remember**: The best way to understand this code is to break it, fix it, and see how the pieces connect!

*Happy exploring!* 🚀 