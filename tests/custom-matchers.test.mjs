import { describe, it, expect, beforeEach, afterEach } from '../src/index.mjs';

describe('Custom Matchers', () => {
  
  afterEach(() => {
    // Clean up custom matchers after each test
    expect.extend.clear();
  });

  describe('Basic Custom Matcher Registration', () => {
    it('should allow registering a simple custom matcher', () => {
      expect.extend({
        toBeEven(received) {
          const pass = received % 2 === 0;
          return {
            pass,
            message: () => pass 
              ? `Expected ${received} not to be even`
              : `Expected ${received} to be even`
          };
        }
      });

      expect(4).toBeEven();
      expect(() => expect(3).toBeEven()).toThrow('Expected 3 to be even');
    });

    it('should support custom matchers with negation', () => {
      expect.extend({
        toBeOdd(received) {
          const pass = received % 2 === 1;
          return {
            pass,
            message: () => pass 
              ? `Expected ${received} not to be odd`
              : `Expected ${received} to be odd`
          };
        }
      });

      expect(3).toBeOdd();
      expect(4).not.toBeOdd();
      expect(() => expect(4).toBeOdd()).toThrow('Expected 4 to be odd');
      expect(() => expect(3).not.toBeOdd()).toThrow('Expected 3 not to be odd');
    });
  });

  describe('Complex Custom Matchers', () => {
    it('should support matchers with multiple arguments', () => {
      expect.extend({
        toBeBetween(received, min, max) {
          const pass = received >= min && received <= max;
          return {
            pass,
            message: () => pass
              ? `Expected ${received} not to be between ${min} and ${max}`
              : `Expected ${received} to be between ${min} and ${max}`
          };
        }
      });

      expect(5).toBeBetween(1, 10);
      expect(15).not.toBeBetween(1, 10);
      expect(() => expect(15).toBeBetween(1, 10)).toThrow('Expected 15 to be between 1 and 10');
    });

    it('should support string validation matchers', () => {
      expect.extend({
        toBeValidEmail(received) {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          const pass = typeof received === 'string' && emailRegex.test(received);
          return {
            pass,
            message: () => pass
              ? `Expected "${received}" not to be a valid email`
              : `Expected "${received}" to be a valid email`
          };
        },
        
        toStartWith(received, prefix) {
          const pass = typeof received === 'string' && received.startsWith(prefix);
          return {
            pass,
            message: () => pass
              ? `Expected "${received}" not to start with "${prefix}"`
              : `Expected "${received}" to start with "${prefix}"`
          };
        }
      });

      expect('test@example.com').toBeValidEmail();
      expect('invalid-email').not.toBeValidEmail();
      expect('hello world').toStartWith('hello');
      expect('goodbye world').not.toStartWith('hello');
    });
  });

  describe('Array and Object Custom Matchers', () => {
    it('should support array-specific matchers', () => {
      expect.extend({
        toHaveUniqueItems(received) {
          if (!Array.isArray(received)) {
            return {
              pass: false,
              message: () => `Expected ${received} to be an array`
            };
          }
          
          const unique = new Set(received);
          const pass = unique.size === received.length;
          return {
            pass,
            message: () => pass
              ? `Expected array to have duplicate items`
              : `Expected array to have unique items, but found duplicates`
          };
        },

        toHaveMinLength(received, minLength) {
          const hasLength = received && typeof received.length === 'number';
          if (!hasLength) {
            return {
              pass: false,
              message: () => `Expected ${received} to have a length property`
            };
          }
          
          const pass = received.length >= minLength;
          return {
            pass,
            message: () => pass
              ? `Expected length ${received.length} not to be at least ${minLength}`
              : `Expected length ${received.length} to be at least ${minLength}`
          };
        }
      });

      expect([1, 2, 3]).toHaveUniqueItems();
      expect([1, 2, 2]).not.toHaveUniqueItems();
      expect([1, 2, 3, 4, 5]).toHaveMinLength(3);
      expect('hello').toHaveMinLength(3);
    });

    it('should support object property matchers', () => {
      expect.extend({
        toHaveRequiredProperties(received, ...requiredProps) {
          if (typeof received !== 'object' || received === null) {
            return {
              pass: false,
              message: () => `Expected ${received} to be an object`
            };
          }
          
          const missingProps = requiredProps.filter(prop => !(prop in received));
          const pass = missingProps.length === 0;
          
          return {
            pass,
            message: () => pass
              ? `Expected object not to have all required properties: ${requiredProps.join(', ')}`
              : `Expected object to have required properties: ${missingProps.join(', ')}`
          };
        }
      });

      const user = { name: 'John', email: 'john@example.com', age: 30 };
      expect(user).toHaveRequiredProperties('name', 'email');
      expect(() => expect(user).toHaveRequiredProperties('name', 'email', 'phone'))
        .toThrow('Expected object to have required properties: phone');
    });
  });

  describe('Async Custom Matchers', () => {
    it('should support matchers that work with promises', () => {
      expect.extend({
        toEventuallyEqual(received, expected) {
          // For this test, we'll treat the received value as the resolved value
          // In a real implementation, this might await the promise
          const pass = received === expected;
          return {
            pass,
            message: () => pass
              ? `Expected promise not to resolve to ${expected}`
              : `Expected promise to resolve to ${expected}, but got ${received}`
          };
        }
      });

      // Test with resolved values (simulating async behavior)
      expect('hello').toEventuallyEqual('hello');
      expect(() => expect('hello').toEventuallyEqual('world'))
        .toThrow('Expected promise to resolve to world, but got hello');
    });
  });

  describe('Custom Matcher Context and Utilities', () => {
    it('should provide access to matcher context and utilities', () => {
      expect.extend({
        toBeASpecialNumber(received) {
          // Access the context (this)
          const isNegated = this.isNot;
          const pass = typeof received === 'number' && received > 100;
          
          // Use utility functions
          const hint = this.utils.matcherHint('toBeASpecialNumber', 'received', '');
          
          return {
            pass,
            message: () => {
              const receivedStr = this.utils.printReceived(received);
              return pass
                ? `${hint}\n\nExpected ${receivedStr} not to be a special number (> 100)`
                : `${hint}\n\nExpected ${receivedStr} to be a special number (> 100)`;
            }
          };
        }
      });

      expect(150).toBeASpecialNumber();
      expect(50).not.toBeASpecialNumber();
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid matcher registration', () => {
      expect(() => {
        expect.extend({
          invalidMatcher: 'not a function'
        });
      }).toThrow("Matcher 'invalidMatcher' must be a function");
    });

    it('should handle invalid matcher return values', () => {
      expect.extend({
        badMatcher(received) {
          return 'invalid return'; // Should return object with pass and message
        }
      });

      expect(() => {
        expect(5).badMatcher();
      }).toThrow("Matcher 'badMatcher' must return an object with 'pass' and 'message' properties");
    });

    it('should handle missing pass property', () => {
      expect.extend({
        missingPass(received) {
          return {
            message: () => 'test message'
            // Missing pass property
          };
        }
      });

      expect(() => {
        expect(5).missingPass();
      }).toThrow("Matcher 'missingPass' must return a 'pass' boolean property");
    });
  });

  describe('Real-World Examples', () => {
    it('should work with practical domain-specific matchers', () => {
      // HTTP Status Code Matcher
      expect.extend({
        toBeSuccessStatus(received) {
          const pass = received >= 200 && received < 300;
          return {
            pass,
            message: () => pass
              ? `Expected status ${received} not to be a success status (200-299)`
              : `Expected status ${received} to be a success status (200-299)`
          };
        },
        
        // Date Matcher
        toBeToday(received) {
          const today = new Date().toDateString();
          const receivedDate = new Date(received).toDateString();
          const pass = today === receivedDate;
          return {
            pass,
            message: () => pass
              ? `Expected ${received} not to be today`
              : `Expected ${received} to be today`
          };
        },
        
        // Color Hex Matcher
        toBeValidHexColor(received) {
          const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
          const pass = typeof received === 'string' && hexRegex.test(received);
          return {
            pass,
            message: () => pass
              ? `Expected "${received}" not to be a valid hex color`
              : `Expected "${received}" to be a valid hex color`
          };
        }
      });

      expect(200).toBeSuccessStatus();
      expect(404).not.toBeSuccessStatus();
      
      expect(new Date()).toBeToday();
      expect(new Date('2020-01-01')).not.toBeToday();
      
      expect('#FF0000').toBeValidHexColor();
      expect('#F00').toBeValidHexColor();
      expect('red').not.toBeValidHexColor();
    });
  });
}); 