import { describe, it, expect, jest, mockImport } from '../src/index.mjs';
import { Calculator } from './example-module.mjs';

describe('Advanced Mock Features', () => {
  describe('Mock Names', () => {
    it('should support mock names', () => {
      const mockFn = jest.fn().mockName('myMock');
      expect(mockFn.getMockName()).toBe('myMock');
    });
  });

  describe('Spy On', () => {
    it('should spy on object methods', () => {
      const calculator = new Calculator();
      const addSpy = jest.spyOn(calculator, 'add');

      const result = calculator.add(5);
      expect(addSpy).toHaveBeenCalledWith(5);
      expect(result).toBe(5); // Calculator starts at 0, adding 5 gives 5
      expect(calculator.getValue()).toBe(5);

      addSpy.mockRestore();
      calculator.add(3);
      expect(addSpy).not.toHaveBeenCalledWith(3);
    });

    it('should throw when spying on non-function', () => {
      const calculator = new Calculator();
      expect(() => jest.spyOn(calculator, 'value')).toThrow();
    });
  });

  describe('Spy On Property', () => {
    it('should spy on object properties', () => {
      const obj = {
        get value() { return 42; }
      };

      const valueSpy = jest.spyOnProperty(obj, 'value');
      expect(obj.value).toBe(42);
      expect(valueSpy).toHaveBeenCalled();

      valueSpy.mockRestore();
    });

    it('should throw when spying on non-existent property', () => {
      const obj = {};
      expect(() => jest.spyOnProperty(obj, 'nonexistent')).toThrow();
    });
  });

  describe('Module Mocking', () => {
    it('should mock module exports', async () => {
      const mockModule = {
        add: jest.fn().mockReturnValue(42),
        subtract: jest.fn().mockImplementation((a, b) => a - b),
        multiply: jest.fn().mockResolvedValue(100),
        divide: jest.fn().mockRejectedValue('division by zero')
      };

      jest.mock('./example-module.mjs', mockModule);

      const module = await mockImport('./example-module.mjs');
      expect(module.add(1, 2)).toBe(42);
      expect(module.subtract(5, 3)).toBe(2);
      
      // Test async resolved value
      const multiplyResult = await module.multiply(10, 10);
      expect(multiplyResult).toBe(100);
      
      // Test async rejected value
      try {
        await module.divide(10, 0);
        throw new Error('Should have thrown');
      } catch (error) {
        expect(error).toBe('division by zero');
      }
    });

    it('should mock class methods', () => {
      const calculator = new Calculator();
      const addSpy = jest.spyOn(calculator, 'add');
      const getValueSpy = jest.spyOn(calculator, 'getValue');

      calculator.add(5);
      expect(addSpy).toHaveBeenCalledWith(5);
      expect(getValueSpy).toHaveBeenCalled();
      expect(calculator.getValue()).toBe(5);

      addSpy.mockRestore();
      getValueSpy.mockRestore();
    });
  });
}); 