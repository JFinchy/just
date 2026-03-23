import { describe, it, expect, jest, beforeEach } from '../src/index.mjs';

describe('Enhanced Mock System', () => {
  
  // Test class for spying on
  class TestCalculator {
    constructor() {
      this.value = 0;
    }
    
    add(n) {
      this.value += n;
      return this.value;
    }
    
    multiply(n) {
      this.value *= n;
      return this.value;
    }
    
    get currentValue() {
      return this.value;
    }
  }

  describe('Global Call Order Tracking', () => {
    let mock1, mock2, mock3;
    
    beforeEach(() => {
      jest.clearAllMocks();
      mock1 = jest.fn();
      mock2 = jest.fn();
      mock3 = jest.fn();
    });

    it('should track global call order across all mocks', () => {
      // Call mocks in a specific order
      mock1('first');
      mock2('second');
      mock3('third');
      mock1('fourth');

      // Check call order is tracked globally
      const mock1Calls = mock1.mock.invocationCallOrder;
      const mock2Calls = mock2.mock.invocationCallOrder;
      const mock3Calls = mock3.mock.invocationCallOrder;

      // First call to mock1 should be first overall
      expect(mock1Calls[0]).toBe(1);
      // Call to mock2 should be second overall
      expect(mock2Calls[0]).toBe(2);
      // Call to mock3 should be third overall
      expect(mock3Calls[0]).toBe(3);
      // Second call to mock1 should be fourth overall
      expect(mock1Calls[1]).toBe(4);
      
      // Verify ascending order
      expect(mock1Calls[0]).toBeLessThan(mock2Calls[0]);
      expect(mock2Calls[0]).toBeLessThan(mock3Calls[0]);
      expect(mock3Calls[0]).toBeLessThan(mock1Calls[1]);
    });

    it('should include call order in call records', () => {
      mock1('test');
      mock2('test2');
      
      expect(mock1.mock.calls[0]).toHaveProperty('callOrder');
      expect(mock2.mock.calls[0]).toHaveProperty('callOrder');
      expect(mock1.mock.calls[0].callOrder).toBe(1);
      expect(mock2.mock.calls[0].callOrder).toBe(2);
    });
  });

  describe('Error Handling and Recording', () => {
    it('should record thrown errors in mock results', () => {
      const errorMock = jest.fn(() => {
        throw new Error('Test error');
      });

      expect(() => errorMock('test')).toThrow('Test error');

      // Check that the error was recorded
      expect(errorMock.mock.results).toHaveLength(1);
      expect(errorMock.mock.results[0].type).toBe('throw');
      expect(errorMock.mock.results[0].value).toBeInstanceOf(Error);
      expect(errorMock.mock.results[0].value.message).toBe('Test error');
    });

    it('should record successful returns in mock results', () => {
      const successMock = jest.fn(() => 'success');
      
      const result = successMock('test');
      
      expect(result).toBe('success');
      expect(successMock.mock.results).toHaveLength(1);
      expect(successMock.mock.results[0].type).toBe('return');
      expect(successMock.mock.results[0].value).toBe('success');
    });
  });

  describe('Global Mock Management', () => {
    let calculator;
    let addSpy, multiplySpy, valueSpy;

    beforeEach(() => {
      calculator = new TestCalculator();
    });

    it('should track all mocks and spies globally', () => {
      // Create various types of mocks and spies
      const regularMock = jest.fn();
      addSpy = jest.spyOn(calculator, 'add');
      multiplySpy = jest.spyOn(calculator, 'multiply');
      valueSpy = jest.spyOnProperty(calculator, 'currentValue');

      // Verify they're all being tracked
      regularMock('test');
      calculator.add(5);
      calculator.multiply(2);
      const value = calculator.currentValue;

      // All should have call records
      expect(regularMock.mock.calls).toHaveLength(1);
      expect(addSpy.mock.calls).toHaveLength(1);
      expect(multiplySpy.mock.calls).toHaveLength(1);
      expect(valueSpy.mock.calls).toHaveLength(1);
    });

    it('should clear all mock call histories with clearAllMocks', () => {
      const mock1 = jest.fn();
      const mock2 = jest.fn();
      addSpy = jest.spyOn(calculator, 'add');

      // Make some calls
      mock1('test1');
      mock2('test2');
      calculator.add(5);

      // Verify calls were recorded
      expect(mock1.mock.calls).toHaveLength(1);
      expect(mock2.mock.calls).toHaveLength(1);
      expect(addSpy.mock.calls).toHaveLength(1);

      // Clear all mocks
      jest.clearAllMocks();

      // Verify call histories are cleared but mocks still work
      expect(mock1.mock.calls).toHaveLength(0);
      expect(mock2.mock.calls).toHaveLength(0);
      expect(addSpy.mock.calls).toHaveLength(0);

      // Verify they still function
      mock1('new call');
      expect(mock1.mock.calls).toHaveLength(1);
    });

    it('should reset all mocks with resetAllMocks', () => {
      const mock = jest.fn(() => 'original');
      mock.mockReturnValue('mocked');
      addSpy = jest.spyOn(calculator, 'add');

      // Make calls and verify mock implementation
      expect(mock()).toBe('mocked');
      calculator.add(5);

      jest.resetAllMocks();

      // Mock should be reset to no implementation
      expect(mock()).toBeUndefined();
      expect(mock.mock.calls).toHaveLength(1); // New call after reset
      expect(addSpy.mock.calls).toHaveLength(0); // Reset clears history
    });

    it('should restore all spies with restoreAllMocks', () => {
      const originalAdd = calculator.add;
      addSpy = jest.spyOn(calculator, 'add');
      multiplySpy = jest.spyOn(calculator, 'multiply');

      // Verify spies are active
      calculator.add(5);
      expect(addSpy.mock.calls).toHaveLength(1);

      // Restore all
      jest.restoreAllMocks();

      // Original methods should be restored
      expect(calculator.add).toBe(originalAdd);
      
      // Calling methods shouldn't be tracked anymore
      calculator.add(3);
      // The spy should not record new calls after restore
      expect(addSpy.mock.calls).toHaveLength(1); // Still has old calls but no new ones
    });
  });

  describe('Mock Names and Debugging', () => {
    it('should support custom mock names', () => {
      const namedMock = jest.fn().mockName('customMockName');
      
      expect(namedMock.getMockName()).toBe('customMockName');
      expect(namedMock.mock.getMockName()).toBe('customMockName');
    });

    it('should support chaining with mockName', () => {
      const chainedMock = jest.fn()
        .mockName('chainedMock')
        .mockReturnValue('chained');
      
      expect(chainedMock.getMockName()).toBe('chainedMock');
      expect(chainedMock()).toBe('chained');
    });
  });

  describe('Advanced Mock Functionality', () => {
    it('should handle complex mock implementations', () => {
      const complexMock = jest.fn()
        .mockImplementationOnce(() => 'first')
        .mockImplementationOnce(() => 'second')
        .mockImplementation(() => 'default');
      
      expect(complexMock()).toBe('first');
      expect(complexMock()).toBe('second');
      expect(complexMock()).toBe('default');
      expect(complexMock()).toBe('default'); // Should use default implementation
    });

    it('should support async mock implementations', async () => {
      const asyncMock = jest.fn()
        .mockResolvedValueOnce('async success')
        .mockRejectedValueOnce(new Error('async error'))
        .mockResolvedValue('default async');
      
      expect(await asyncMock()).toBe('async success');
      
      await expect(asyncMock()).rejects.toThrow('async error');
      
      expect(await asyncMock()).toBe('default async');
    });
  });

  describe('Integration with Assertions', () => {
    it('should work with all mock assertion matchers', () => {
      const mock = jest.fn()
        .mockReturnValueOnce('first')
        .mockReturnValueOnce('second');
      
      mock('arg1');
      mock('arg2', 'arg3');
      
      expect(mock).toHaveBeenCalled();
      expect(mock).toHaveBeenCalledTimes(2);
      expect(mock).toHaveBeenCalledWith('arg1');
      expect(mock).toHaveBeenLastCalledWith('arg2', 'arg3');
      expect(mock).toHaveBeenNthCalledWith(1, 'arg1');
      expect(mock).toHaveBeenNthCalledWith(2, 'arg2', 'arg3');
    });
  });
}); 