import { describe, it, expect } from '../src/index.mjs';

describe('Enhanced Assertion Matchers', () => {
  
  describe('toBeCloseTo - Floating Point Comparisons', () => {
    it('should handle floating point precision issues', () => {
      expect(0.1 + 0.2).toBeCloseTo(0.3);
      expect(Math.PI).toBeCloseTo(3.14, 2);
      expect(Math.sqrt(2)).toBeCloseTo(1.414, 3);
    });

    it('should fail when numbers are not close enough', () => {
      expect(() => expect(0.1).toBeCloseTo(0.2)).toThrow();
    });

    it('should work with negation', () => {
      expect(1.23).not.toBeCloseTo(1.25, 2);
    });
  });

  describe('toHaveLength - Length/Size Checks', () => {
    it('should check array lengths', () => {
      expect([1, 2, 3]).toHaveLength(3);
      expect([]).toHaveLength(0);
    });

    it('should check string lengths', () => {
      expect('hello').toHaveLength(5);
      expect('').toHaveLength(0);
    });

    it('should work with negation', () => {
      expect([1, 2]).not.toHaveLength(5);
      expect('hello').not.toHaveLength(10);
    });

    it('should fail for non-length objects', () => {
      expect(() => expect({}).toHaveLength(0)).toThrow();
    });
  });

  describe('toHaveProperty - Object Property Checks', () => {
    const user = {
      name: 'John',
      profile: {
        age: 30,
        location: 'NYC'
      }
    };

    it('should check for simple properties', () => {
      expect(user).toHaveProperty('name');
      expect(user).toHaveProperty('name', 'John');
    });

    it('should check for nested properties', () => {
      expect(user).toHaveProperty('profile.age');
      expect(user).toHaveProperty('profile.age', 30);
      expect(user).toHaveProperty('profile.location', 'NYC');
    });

    it('should work with negation', () => {
      expect(user).not.toHaveProperty('email');
      expect(user).not.toHaveProperty('name', 'Jane');
      expect(user).not.toHaveProperty('profile.salary');
    });

    it('should fail for missing properties', () => {
      expect(() => expect(user).toHaveProperty('missing')).toThrow();
    });
  });

  describe('toBeInstanceOf - Constructor/Class Checks', () => {
    it('should check built-in types', () => {
      expect(new Date()).toBeInstanceOf(Date);
      expect([]).toBeInstanceOf(Array);
      expect(new Error('test')).toBeInstanceOf(Error);
      expect(new RegExp('test')).toBeInstanceOf(RegExp);
    });

    it('should work with custom classes', () => {
      class CustomClass {}
      const instance = new CustomClass();
      expect(instance).toBeInstanceOf(CustomClass);
    });

    it('should work with negation', () => {
      expect('string').not.toBeInstanceOf(Number);
      expect(42).not.toBeInstanceOf(String);
    });

    it('should fail for wrong types', () => {
      expect(() => expect('string').toBeInstanceOf(Date)).toThrow();
    });
  });

  describe('toBeNaN - Not a Number Checks', () => {
    it('should detect NaN values', () => {
      expect(NaN).toBeNaN();
      expect(0 / 0).toBeNaN();
      expect(parseInt('not a number')).toBeNaN();
    });

    it('should work with negation', () => {
      expect(42).not.toBeNaN();
      expect('42').not.toBeNaN();
      expect(Infinity).not.toBeNaN();
    });

    it('should fail for non-NaN values', () => {
      expect(() => expect(42).toBeNaN()).toThrow();
    });
  });

  describe('Comparison Operators', () => {
    describe('toBeGreaterThanOrEqual', () => {
      it('should pass for greater than or equal values', () => {
        expect(5).toBeGreaterThanOrEqual(5);
        expect(10).toBeGreaterThanOrEqual(5);
        expect(0).toBeGreaterThanOrEqual(-1);
      });

      it('should work with negation', () => {
        expect(3).not.toBeGreaterThanOrEqual(5);
      });

      it('should fail for smaller values', () => {
        expect(() => expect(3).toBeGreaterThanOrEqual(5)).toThrow();
      });
    });

    describe('toBeLessThanOrEqual', () => {
      it('should pass for less than or equal values', () => {
        expect(5).toBeLessThanOrEqual(5);
        expect(3).toBeLessThanOrEqual(5);
        expect(-1).toBeLessThanOrEqual(0);
      });

      it('should work with negation', () => {
        expect(10).not.toBeLessThanOrEqual(5);
      });

      it('should fail for larger values', () => {
        expect(() => expect(10).toBeLessThanOrEqual(5)).toThrow();
      });
    });
  });

  describe('toStrictEqual - Strict Deep Equality', () => {
    it('should pass for strictly equal objects', () => {
      expect({a: 1, b: 2}).toStrictEqual({a: 1, b: 2});
      expect([1, 2, 3]).toStrictEqual([1, 2, 3]);
    });

    it('should fail for objects with undefined vs missing properties', () => {
      expect(() => {
        expect({a: undefined}).toStrictEqual({});
      }).toThrow();
    });

    it('should fail for different types', () => {
      expect(() => {
        expect('42').toStrictEqual(42);
      }).toThrow();
    });

    it('should work with negation', () => {
      expect({a: 1}).not.toStrictEqual({a: 2});
      expect([1, 2]).not.toStrictEqual([1, 2, 3]);
    });
  });

  describe('Integration with Existing Matchers', () => {
    it('should work alongside original matchers', () => {
      const data = {
        numbers: [1, 2, 3],
        pi: 3.14159,
        user: {
          name: 'Alice',
          age: 25
        }
      };

      // Mix old and new matchers
      expect(data).toHaveProperty('numbers');
      expect(data.numbers).toHaveLength(3);
      expect(data.numbers).toContain(2);
      expect(data.pi).toBeCloseTo(3.14, 2);
      expect(data.user.age).toBeGreaterThanOrEqual(18);
      expect(data.user.name).toMatch(/^A/);
      expect(data).toBeInstanceOf(Object);
    });
  });
}); 