# Just - A Custom Jest-like Test Runner

A lightweight, custom test runner built from scratch with ESM support, mocking capabilities, and modern testing features.

## Features

### ✅ Test Runner Core
- **Test Suites**: `describe()` blocks for organizing tests
- **Test Cases**: `it()` blocks for individual tests
- **Hooks**: `beforeAll`, `afterAll`, `beforeEach`, `afterEach`
- **Styled Output**: Colored test results with ✓/✗ indicators
- **Test Summary**: Pass/fail counts and exit codes

### ✅ Assertions
- **Basic**: `toBe()`, `toEqual()`, `toBeTruthy()`, `toBeFalsy()`
- **Type Checks**: `toBeNull()`, `toBeUndefined()`, `toBeDefined()`
- **Comparisons**: `toBeGreaterThan()`, `toBeLessThan()`
- **Patterns**: `toMatch()`, `toContain()`
- **Mock Assertions**: `toBeCalled()`, `toHaveBeenCalledWith()`, `toBeCalledTimes()`
- **Error Handling**: `toThrow()`
- **Async**: `resolves()`, `rejects()`
- **Negation**: `expect().not.toBe()`

### ✅ Function Mocking
- **Mock Functions**: `jest.fn()`
- **Mock Implementation**: `mockImplementation()`, `mockReturnValue()`
- **Async Mocks**: `mockResolvedValue()`, `mockRejectedValue()`
- **Mock Control**: `mockClear()`, `mockReset()`, `mockRestore()`
- **Mock Names**: `mockName()`, `getMockName()`
- **Call Tracking**: Tracks calls, arguments, and results

### ✅ Spying
- **Method Spying**: `jest.spyOn(object, 'method')`
- **Property Spying**: `jest.spyOnProperty(object, 'property')`
- **Spy Restoration**: `mockRestore()` to restore original functions

### ✅ Module Mocking
- **ESM Support**: Works with ES6 modules
- **Mock Registration**: `jest.mock(moduleName, mockExports)`
- **Mock Import**: `mockImport()` for importing mocked modules
- **Real Module Access**: `jest.requireActual()` for bypassing mocks
- **Mock Management**: `resetAllMocks()`, `clearAllMocks()`, `restoreAllMocks()`

### ✅ Timer Mocking
- **Fake Timers**: `jest.useFakeTimers()`
- **Timer Control**: `jest.advanceTimersByTime(ms)`
- **Date Mocking**: Mocks `Date.now()` and `new Date()`
- **Timer Restoration**: `jest.useRealTimers()`

## Usage Examples

### Basic Testing
```javascript
import { describe, it, expect } from './src/index.mjs';

describe('Math Operations', () => {
  it('should add numbers correctly', () => {
    expect(1 + 2).toBe(3);
  });

  it('should handle arrays', () => {
    expect([1, 2, 3]).toContain(2);
  });
});
```

### Function Mocking
```javascript
import { describe, it, expect, jest } from './src/index.mjs';

describe('Function Mocks', () => {
  it('should create and track mock calls', () => {
    const mockFn = jest.fn().mockReturnValue(42);
    
    const result = mockFn('test', 123);
    
    expect(result).toBe(42);
    expect(mockFn).toHaveBeenCalledWith('test', 123);
    expect(mockFn).toHaveBeenCalledTimes(1);
  });
});
```

### Module Mocking (ESM)
```javascript
import { describe, it, expect, jest, mockImport } from './src/index.mjs';

describe('Module Mocking', () => {
  it('should mock ES6 modules', async () => {
    // Mock before importing
    const mockModule = {
      add: jest.fn().mockReturnValue(42)
    };
    jest.mock('./math.mjs', mockModule);

    // Use mockImport to get the mocked module
    const math = await mockImport('./math.mjs');
    expect(math.add(1, 2)).toBe(42);
  });
});
```

### Timer Mocking
```javascript
import { describe, it, expect, jest, beforeEach, afterEach } from './src/index.mjs';

describe('Timer Tests', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should control time', () => {
    const callback = jest.fn();
    setTimeout(callback, 1000);
    
    expect(callback).not.toBeCalled();
    jest.advanceTimersByTime(1000);
    expect(callback).toBeCalled();
  });
});
```

### Spying
```javascript
import { describe, it, expect, jest } from './src/index.mjs';

describe('Spying', () => {
  it('should spy on object methods', () => {
    const obj = { method: () => 'original' };
    const spy = jest.spyOn(obj, 'method');
    
    obj.method();
    expect(spy).toHaveBeenCalled();
    
    spy.mockRestore();
  });
});
```

## ESM vs CommonJS Considerations

### Key Differences
- **ESM**: Static imports, analyzed at compile time
- **CommonJS**: Dynamic requires, resolved at runtime

### Best Practices for ESM
1. **Mock before import**: Always call `jest.mock()` before importing
2. **Use `mockImport()`**: Instead of regular `import()` in tests
3. **Import in tests**: Import modules inside test functions to avoid side effects
4. **Handle async**: Use `await` with dynamic imports

### Example Pattern
```javascript
// ❌ Don't do this
import { myFunction } from './module.mjs';
jest.mock('./module.mjs', mockImpl); // Too late!

// ✅ Do this instead
import { jest, mockImport } from './test-runner/index.mjs';

describe('Tests', () => {
  it('should work with mocks', async () => {
    jest.mock('./module.mjs', mockImpl);
    const { myFunction } = await mockImport('./module.mjs');
    // Now myFunction is mocked
  });
});
```

## Running Tests

```bash
npm test
```

## File Structure
```
src/
├── index.mjs              # Main exports
├── cli.mjs               # CLI interface
└── core/
    ├── TestRunner.mjs    # Test execution engine
    ├── Assertion.mjs     # Assertion library
    ├── Mock.mjs          # Function mocking & spying
    └── ModuleMock.mjs    # Module mocking system

tests/
├── example.test.mjs      # Basic test examples
├── mock.test.mjs         # Mock functionality tests
├── advanced-mock.test.mjs # Advanced mocking features
├── timer-mock.test.mjs   # Timer mocking examples
└── example-module.mjs    # Example module for testing
```

## Implementation Highlights

- **ESM-First**: Built for modern ES6 modules
- **No Dependencies**: Pure Node.js implementation
- **Lightweight**: Minimal overhead, fast execution
- **Jest-Compatible**: Familiar API for easy migration
- **Extensible**: Clean architecture for adding features

This test runner demonstrates the core concepts of testing frameworks while providing practical functionality for real-world testing scenarios. 