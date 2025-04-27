import { TestRunner } from './core/TestRunner.mjs';
import { Assertion } from './core/Assertion.mjs';
import { Mock, spyOn, spyOnProperty, MockTimers } from './core/Mock.mjs';
import { ModuleMock } from './core/ModuleMock.mjs';

// Create singleton instances
const runner = new TestRunner();
const moduleMock = new ModuleMock();
const mockTimers = new MockTimers();

// Create a mocked import function
const mockedImport = moduleMock.createMockedImport();

// Export the test runner API
export const describe = runner.describe.bind(runner);
export const it = runner.it.bind(runner);
export const beforeAll = runner.beforeAll.bind(runner);
export const afterAll = runner.afterAll.bind(runner);
export const beforeEach = runner.beforeEach.bind(runner);
export const afterEach = runner.afterEach.bind(runner);

// Export the assertion API with async support
export const expect = (value) => {
  const assertion = new Assertion(value);
  
  // Add async assertion support
  if (value && typeof value.then === 'function') {
    assertion.resolves = new Assertion(value).resolves.bind(assertion);
    assertion.rejects = new Assertion(value).rejects.bind(assertion);
  }
  
  return assertion;
};

// Export a mocked import function for tests to use
export const mockImport = async (moduleName) => {
  return await moduleMock.getModule(moduleName);
};

// Export the mock API
export const jest = {
  fn: (implementation) => new Mock(implementation).getMockFn(),
  mock: (moduleName, mockExports) => moduleMock.mock(moduleName, mockExports),
  resetAllMocks: () => moduleMock.resetAllMocks(),
  resetModules: () => moduleMock.resetModules(),
  clearAllMocks: () => moduleMock.clearAllMocks(),
  restoreAllMocks: () => moduleMock.restoreAllMocks(),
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