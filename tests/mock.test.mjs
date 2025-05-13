import { describe, it, expect, jest } from '../src/index.mjs';

describe('Mock System', () => {
  describe('Function Mocks', () => {
    it('should create a mock function', () => {
      const mockFn = jest.fn();
      expect(mockFn).toBeDefined();
      expect(typeof mockFn).toBe('function');
    });

    it('should track function calls', () => {
      const mockFn = jest.fn();
      mockFn('hello', 'world');
      expect(mockFn.mock.calls.length).toBe(1);
      expect(mockFn.mock.calls[0].args).toEqual(['hello', 'world']);
    });

    it('should support mock implementation', () => {
      const mockFn = jest.fn().mockImplementation((a, b) => a + b);
      expect(mockFn(1, 2)).toBe(3);
    });

    it('should support mock return value', () => {
      const mockFn = jest.fn().mockReturnValue(42);
      expect(mockFn()).toBe(42);
    });

    it('should support mock resolved value', async () => {
      const mockFn = jest.fn().mockResolvedValue(42);
      const result = await mockFn();
      expect(result).toBe(42);
    });

    it('should support mock rejected value', async () => {
      const mockFn = jest.fn().mockRejectedValue('error');
      try {
        await mockFn();
      } catch (error) {
        expect(error).toBe('error');
      }
    });

    it('should support mock reset', () => {
      const mockFn = jest.fn().mockReturnValue(42);
      mockFn();
      mockFn.mockReset();
      expect(mockFn()).toBeUndefined();
      expect(mockFn.mock.calls.length).toBe(0);
    });
  });

  describe('Module Mocks', () => {
    it('should mock a module', () => {
      const mockModule = {
        hello: 'world',
        add: (a, b) => a + b
      };
      jest.mock('./example-module.mjs', mockModule);
      expect(jest.isMocked('./example-module.mjs')).toBe(true);
      expect(jest.getMock('./example-module.mjs')).toBe(mockModule);
    });

    it('should reset all mocks', () => {
      jest.mock('./module1.mjs', { value: 1 });
      jest.mock('./module2.mjs', { value: 2 });
      jest.resetAllMocks();
      expect(jest.isMocked('./module1.mjs')).toBe(false);
      expect(jest.isMocked('./module2.mjs')).toBe(false);
    });

    it('should clear all mocks', () => {
      jest.mock('./module1.mjs', { value: 1 });
      jest.clearAllMocks();
      expect(jest.isMocked('./module1.mjs')).toBe(false);
    });

    it('should restore all mocks', () => {
      const mockModule = { value: 1 };
      jest.mock('./module1.mjs', mockModule);
      jest.mock('./module1.mjs', { value: 2 });
      jest.restoreAllMocks();
      expect(jest.isMocked('./module1.mjs')).toBe(false);
    });
  });
}); 