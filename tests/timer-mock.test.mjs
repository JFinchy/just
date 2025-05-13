import { describe, it, expect, jest, beforeEach, afterEach, mockImport } from '../src/index.mjs';

describe('Timer Mocking', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should mock setTimeout', () => {
    const callback = jest.fn();
    setTimeout(callback, 1000);
    expect(callback).not.toBeCalled();
    jest.advanceTimersByTime(1000);
    expect(callback).toBeCalled();
  });

  it('should mock setInterval', () => {
    const callback = jest.fn();
    setInterval(callback, 1000);
    expect(callback).not.toBeCalled();
    jest.advanceTimersByTime(1000);
    expect(callback).toBeCalledTimes(1);
    jest.advanceTimersByTime(1000);
    expect(callback).toBeCalledTimes(2);
  });

  it('should mock Date', () => {
    const now = Date.now();
    jest.advanceTimersByTime(1000);
    expect(Date.now()).toBe(now + 1000);
  });
});

describe('Module Mocking Patterns', () => {
  it('should demonstrate proper async module mocking', async () => {
    // Mock the module before importing
    const mockModule = {
      add: jest.fn().mockReturnValue(42)
    };
    jest.mock('./example-module.mjs', mockModule);

    // Import the module using mockImport
    const module = await mockImport('./example-module.mjs');
    expect(module.add(1, 2)).toBe(42);
  });

  it('should demonstrate switching between mock and real module', async () => {
    // First use the mock
    const mockModule = {
      add: jest.fn().mockReturnValue(42)
    };
    jest.mock('./example-module.mjs', mockModule);
    
    const mockedModule = await mockImport('./example-module.mjs');
    expect(mockedModule.add(1, 2)).toBe(42);

    // Then use the real module
    const realModule = await jest.requireActual('./example-module.mjs');
    expect(realModule.add(1, 2)).toBe(3);
  });

  it('should demonstrate mocking a module with async functions', async () => {
    const mockModule = {
      async fetchData() {
        return { data: 'mocked' };
      }
    };
    jest.mock('./example-module.mjs', mockModule);

    const module = await mockImport('./example-module.mjs');
    const result = await module.fetchData();
    expect(result).toEqual({ data: 'mocked' });
  });
});

// Example of a test that needs to mock a module with side effects
describe('Module with Side Effects', () => {
  it('should handle modules with side effects', async () => {
    // Mock the module before any imports
    const mockModule = {
      init: jest.fn(),
      getData: jest.fn().mockReturnValue('mocked')
    };
    jest.mock('./example-module.mjs', mockModule);

    // Import the module inside the test to avoid side effects
    const module = await mockImport('./example-module.mjs');
    expect(module.getData()).toBe('mocked');
    expect(mockModule.init).not.toBeCalled();

    // Call init explicitly
    module.init();
    expect(mockModule.init).toBeCalled();
  });
}); 