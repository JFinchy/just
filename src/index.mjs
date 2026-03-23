import { TestRunner } from './core/TestRunner.mjs';
import { Assertion } from './core/Assertion.mjs';
import { Mock, spyOn, spyOnProperty, MockTimers } from './core/Mock.mjs';
import { ModuleMock } from './core/ModuleMock.mjs';
import { runner } from './core/runnerSingleton.mjs';
import { extend, clearCustomMatchers } from './core/CustomMatchers.mjs';
import { isMainThread } from 'worker_threads';

// Create singleton instances
const moduleMock = new ModuleMock();
const mockTimers = new MockTimers();

// Create a mocked import function
const mockedImport = moduleMock.createMockedImport();

// 🎭 Worker Thread Support - Use worker's test runner if available
const getTestRunner = () => {
  if (!isMainThread && globalThis.__workerTestRunner) {
    return globalThis.__workerTestRunner;
  }
  return runner;
};

// Export the test runner API with worker thread support
export const describe = (...args) => getTestRunner().describe(...args);
export const it = (...args) => getTestRunner().it(...args);
export const beforeAll = (...args) => getTestRunner().beforeAll(...args);
export const afterAll = (...args) => getTestRunner().afterAll(...args);
export const beforeEach = (...args) => getTestRunner().beforeEach(...args);
export const afterEach = (...args) => getTestRunner().afterEach(...args);

// Add skip/only/todo functionality
describe.skip = (name, fn) => getTestRunner().describe(name, fn, { skip: true });
describe.only = (name, fn) => getTestRunner().describe(name, fn, { only: true });

it.skip = (name, fn) => getTestRunner().it(name, fn, { skip: true });
it.only = (name, fn) => getTestRunner().it(name, fn, { only: true });
it.todo = (name) => getTestRunner().todo(name);

// Export the assertion API with async support
export const expect = (value) => {
  const assertion = new Assertion(value);
  return assertion;
};

// Add extend method to expect
expect.extend = extend;
expect.extend.clear = clearCustomMatchers;

// Export a mocked import function for tests to use
export const mockImport = async (moduleName) => {
  return await moduleMock.getModule(moduleName);
};

// Export the mock API
export const jest = {
  fn: (implementation) => new Mock(implementation).getMockFn(),
  mock: (moduleName, mockExports) => moduleMock.mock(moduleName, mockExports),
  resetAllMocks: () => {
    moduleMock.resetAllMocks();
    // Also reset mock registry
    if (typeof globalThis.__mockRegistry !== 'undefined') {
      globalThis.__mockRegistry.resetAllMocks();
    }
  },
  resetModules: () => moduleMock.resetModules(),
  clearAllMocks: () => {
    moduleMock.clearAllMocks();
    // Also clear mock registry
    if (typeof globalThis.__mockRegistry !== 'undefined') {
      globalThis.__mockRegistry.clearAllMocks();
    }
  },
  restoreAllMocks: () => {
    moduleMock.restoreAllMocks();
    // Also restore mock registry
    if (typeof globalThis.__mockRegistry !== 'undefined') {
      globalThis.__mockRegistry.restoreAllMocks();
    }
  },
  isMocked: (moduleName) => moduleMock.isMocked(moduleName),
  getMock: (moduleName) => moduleMock.getMock(moduleName),
  spyOn,
  spyOnProperty,
  // Timer mocking
  useFakeTimers: () => {
    mockTimers.mockDate();
    mockTimers.mockTimers();
  },
  useRealTimers: () => mockTimers.restore(),
  advanceTimersByTime: (ms) => mockTimers.advanceTimersByTime(ms),
  runAllTimers: () => mockTimers.runTimers(),
  // Module mocking utilities
  requireActual: async (moduleName) => {
    // Return the actual module bypassing mocks
    return await import(moduleName);
  },
  requireMock: (moduleName) => {
    return moduleMock.getMock(moduleName);
  },
  // Mocked import function
  importMock: async (moduleName) => {
    return await moduleMock.getModule(moduleName);
  }
};

// Export the runner instance for internal use
export const run = runner.run.bind(runner);

export { runner }; 