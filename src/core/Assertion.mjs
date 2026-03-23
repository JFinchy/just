/**
 * ✅ Assertion Engine - The Theater Critic
 * 
 * 🧠 Mental Model: Think of this as a professional theater critic who:
 * - 🍽️ Examines each performance (the actual value)
 * - 📏 Compares it against their expectations (expected value)
 * - ⭐ Gives detailed reviews (pass/fail with helpful messages)
 * - 📝 Writes insightful critiques (error messages that help you improve)
 * 
 * 🎯 Core Philosophy: "Clear feedback leads to better code"
 * Every assertion should tell you EXACTLY what went wrong and how to fix it!
 */

import { hasCustomMatcher, executeCustomMatcher } from './CustomMatchers.mjs';

export class Assertion {
  constructor(value) {
    // 🎭 The "performance" we're about to review
    this.value = value;
    
    // 🎨 Set up Proxy to handle custom matchers dynamically
    return new Proxy(this, {
      get(target, prop, receiver) {
        // 🔍 Check if it's a built-in method first
        if (prop in target || typeof prop !== 'string') {
          return Reflect.get(target, prop, receiver);
        }
        
        // 🎭 Check if it's a custom matcher
        if (hasCustomMatcher(prop)) {
          return function(...args) {
            const result = executeCustomMatcher(prop, target.value, false, ...args);
            
            // 🎪 Handle the result
            if (!result.pass) {
              const message = typeof result.message === 'function' 
                ? result.message() 
                : result.message;
              throw new Error(message);
            }
            
            return target; // Allow chaining
          };
        }
        
        // 🚫 Unknown property
        throw new Error(`Unknown assertion method: ${prop}`);
      }
    });
  }

  /**
   * 🎯 toBe() - Exact Identity Check
   * 
   * 🧠 Mental Model: Like checking if two people are literally the same person
   * Uses === (strict equality) - no type conversion, no deep comparison
   * 
   * 💡 Use When: Comparing primitives, checking for exact references
   * 🚫 Don't Use: For objects/arrays (use toEqual instead)
   * 
   * Examples:
   * ✅ expect(5).toBe(5)           // Same number
   * ✅ expect("hi").toBe("hi")     // Same string  
   * ❌ expect({a:1}).toBe({a:1})   // Different objects! Use toEqual()
   */
  toBe(expected) {
    if (this.value !== expected) {
      throw new Error(`Expected ${this.value} to be ${expected}`);
    }
  }

  /**
   * 🔄 toEqual() - Deep Comparison Check
   * 
   * 🧠 Mental Model: Like checking if two houses have the same layout
   * Compares the "contents" not the "container"
   * 
   * 💡 Use When: Comparing objects, arrays, or complex structures
   * 🎯 Learning: This is "structural equality" vs "reference equality"
   * 
   * Examples:
   * ✅ expect({a:1}).toEqual({a:1})     // Same structure
   * ✅ expect([1,2]).toEqual([1,2])     // Same array contents
   * ✅ expect("hi").toEqual("hi")       // Works for primitives too
   */
  toEqual(expected) {
    // 🔍 Quick & dirty deep comparison using JSON
    // 📝 Learning: Real testing libraries use much more sophisticated comparison!
    if (JSON.stringify(this.value) !== JSON.stringify(expected)) {
      throw new Error(`Expected ${JSON.stringify(this.value)} to equal ${JSON.stringify(expected)}`);
    }
  }

  /**
   * ✨ toBeTruthy() - "Does this feel true?"
   * 
   * 🧠 Mental Model: Like asking "Is the glass half full or empty?"
   * JavaScript's idea of "true-ish" values
   * 
   * 🎯 Truthy values: true, 1, "hello", [], {}, -1, "false"
   * 🚫 Falsy values: false, 0, "", null, undefined, NaN
   * 
   * 💡 Use When: You care that something exists, not its exact value
   */
  toBeTruthy() {
    if (!this.value) {
      throw new Error(`Expected ${this.value} to be truthy`);
    }
  }

  /**
   * 🌑 toBeFalsy() - "Does this feel false?"
   * 
   * 🧠 Mental Model: The opposite of toBeTruthy
   * Perfect for checking if something is "empty" or "missing"
   * 
   * 💡 Use When: Validating that cleanup worked, or optional values are absent
   */
  toBeFalsy() {
    if (this.value) {
      throw new Error(`Expected ${this.value} to be falsy`);
    }
  }

  /**
   * 🚫 toBeNull() - Checking for Intentional "Nothing"
   * 
   * 🧠 Mental Model: null = "I deliberately set this to nothing"
   * Different from undefined = "I forgot to set this"
   * 
   * 💡 Use When: APIs return null to mean "not found" or "empty result"
   */
  toBeNull() {
    if (this.value !== null) {
      throw new Error(`Expected ${this.value} to be null`);
    }
  }

  /**
   * ❓ toBeUndefined() - Checking for "Never Set"
   * 
   * 🧠 Mental Model: undefined = "this was never given a value"
   * Like an empty picture frame waiting for a photo
   * 
   * 💡 Use When: Checking that optional parameters weren't provided
   */
  toBeUndefined() {
    if (this.value !== undefined) {
      throw new Error(`Expected ${this.value} to be undefined`);
    }
  }

  /**
   * ✅ toBeDefined() - "Something is there!"
   * 
   * 🧠 Mental Model: The opposite of toBeUndefined
   * Like checking that the picture frame has a photo in it
   * 
   * 💡 Use When: Ensuring required values were provided
   */
  toBeDefined() {
    if (this.value === undefined) {
      throw new Error(`Expected ${this.value} to be defined`);
    }
  }

  /**
   * 📈 toBeGreaterThan() - "Is this bigger?"
   * 
   * 🧠 Mental Model: Like comparing heights or scores
   * Simple numeric comparison using >
   * 
   * 💡 Use When: Validating ranges, performance metrics, counts
   */
  toBeGreaterThan(expected) {
    if (this.value <= expected) {
      throw new Error(`Expected ${this.value} to be greater than ${expected}`);
    }
  }

  /**
   * 📉 toBeLessThan() - "Is this smaller?"
   * 
   * 🧠 Mental Model: The opposite of toBeGreaterThan
   * Useful for checking limits and boundaries
   * 
   * 💡 Use When: Ensuring values stay within acceptable ranges
   */
  toBeLessThan(expected) {
    if (this.value >= expected) {
      throw new Error(`Expected ${this.value} to be less than ${expected}`);
    }
  }

  /**
   * 🔍 toMatch() - Pattern Matching
   * 
   * 🧠 Mental Model: Like checking if text follows a certain pattern
   * Uses regular expressions for flexible string matching
   * 
   * 💡 Use When: Validating formats (emails, phone numbers, etc.)
   * 
   * Example: expect("hello@test.com").toMatch(/.*@.*\.com/)
   */
  toMatch(expected) {
    if (!expected.test(this.value)) {
      throw new Error(`Expected ${this.value} to match ${expected}`);
    }
  }

  /**
   * 📦 toContain() - "Is this inside?"
   * 
   * 🧠 Mental Model: Like checking if a box contains a specific item
   * Works with arrays (checking for elements) and strings (checking for substrings)
   * 
   * 💡 Use When: Verifying collections or searching within text
   */
  toContain(expected) {
    if (Array.isArray(this.value)) {
      // 📚 Array contains element
      if (!this.value.includes(expected)) {
        throw new Error(`Expected ${JSON.stringify(this.value)} to contain ${JSON.stringify(expected)}`);
      }
    } else if (typeof this.value === 'string') {
      // 🔤 String contains substring
      if (!this.value.includes(expected)) {
        throw new Error(`Expected "${this.value}" to contain "${expected}"`);
      }
    } else {
      throw new Error('toContain can only be used with arrays or strings');
    }
  }

  // 🎭 === MOCK-SPECIFIC ASSERTIONS ===
  // These are for testing our fake functions and spies!

  /**
   * 📞 toBeCalled() - "Did someone call this function?"
   * 
   * 🧠 Mental Model: Like checking if your phone rang
   * Verifies that a mock function was invoked at least once
   * 
   * 🎯 Mock Functions Only: Only works with jest.fn() or spies
   * 💡 Use When: You care THAT something was called, not how many times
   */
  toBeCalled() {
    // 🚫 Safety check - make sure this is actually a mock
    if (!this.value || !this.value.mock) {
      throw new Error('toBeCalled can only be used with mock functions');
    }
    if (this.value.mock.calls.length === 0) {
      throw new Error('Expected function to be called');
    }
  }

  /**
   * 🔢 toBeCalledTimes() - "How many times did the phone ring?"
   * 
   * 🧠 Mental Model: Counting exact number of function calls
   * More precise than toBeCalled() - you specify the exact count
   * 
   * 💡 Use When: Testing loops, event handlers, or subscription patterns
   */
  toBeCalledTimes(times) {
    if (!this.value || !this.value.mock) {
      throw new Error('toBeCalledTimes can only be used with mock functions');
    }
    if (this.value.mock.calls.length !== times) {
      throw new Error(`Expected function to be called ${times} times, but was called ${this.value.mock.calls.length} times`);
    }
  }

  /**
   * 📋 toBeCalledWith() - "What did they say when they called?"
   * 
   * 🧠 Mental Model: Like checking the message left on your voicemail
   * Verifies that a function was called with specific arguments
   * 
   * 💡 Use When: Ensuring correct data is passed between functions
   */
  toBeCalledWith(...args) {
    if (!this.value || !this.value.mock) {
      throw new Error('toBeCalledWith can only be used with mock functions');
    }
    
    // 🔍 Search through all calls to see if any match our expected args
    const hasCall = this.value.mock.calls.some(call => 
      call.args.length === args.length && 
      call.args.every((arg, index) => arg === args[index])
    );
    
    if (!hasCall) {
      throw new Error(`Expected function to be called with ${JSON.stringify(args)}`);
    }
  }

  // 🎭 Aliases for Jest compatibility - same functionality, different names
  toHaveBeenCalled() { return this.toBeCalled(); }
  toHaveBeenCalledTimes(times) { return this.toBeCalledTimes(times); }
  toHaveBeenCalledWith(...args) { return this.toBeCalledWith(...args); }

  /**
   * 💥 toThrow() - "Did this explode as expected?"
   * 
   * 🧠 Mental Model: Like testing a firework - you WANT it to explode!
   * Verifies that a function throws an error when called
   * 
   * 💡 Use When: Testing error handling, validation functions
   * 🚨 Important: Pass a FUNCTION, don't call it!
   * 
   * ✅ expect(() => badFunction()).toThrow()
   * ❌ expect(badFunction()).toThrow()  // This calls it immediately!
   */
  toThrow(message) {
    if (typeof this.value !== 'function') {
      throw new Error('toThrow can only be used with functions');
    }
    
    try {
      // 🎬 Try to run the function - we EXPECT it to fail
      this.value();
      // 😱 If we get here, the function didn't throw - that's bad!
      throw new Error('Expected function to throw');
    } catch (error) {
      // ✅ Good! The function threw an error
      // 🔍 If a message was specified, check that it matches
      if (message && error.message !== message) {
        throw new Error(`Expected function to throw "${message}", but got "${error.message}"`);
      }
    }
  }

  /**
   * ⏰ resolves() - "Does this promise deliver good news?"
   * 
   * 🧠 Mental Model: Like waiting for a pizza delivery you know will succeed
   * Tests that a promise resolves (succeeds) with an optional expected value
   * 
   * 💡 Use When: Testing async operations that should succeed
   * 🎯 Usage: await expect(promise).resolves.toBe(expectedValue)
   */
  async resolves(expected) {
    if (!this.value || typeof this.value.then !== 'function') {
      throw new Error('resolves can only be used with promises');
    }
    
    try {
      const result = await this.value;
      // 🎯 If an expected value was provided, check it matches
      if (expected !== undefined && result !== expected) {
        throw new Error(`Expected promise to resolve to ${expected}, but got ${result}`);
      }
    } catch (error) {
      // 😱 The promise rejected when we expected it to resolve
      throw new Error(`Expected promise to resolve, but it rejected with: ${error.message}`);
    }
  }

  /**
   * 💥 rejects - "Does this promise deliver bad news?"
   * 
   * 🧠 Mental Model: Like expecting a pizza delivery to fail
   * Returns a special assertion for checking promise rejections
   * 
   * 💡 Use When: Testing error handling in async operations
   * 🎯 Usage: await expect(badPromise).rejects.toThrow('error message')
   */
  get rejects() {
    if (!this.value || typeof this.value.then !== 'function') {
      throw new Error('rejects can only be used with promises');
    }
    
    return new PromiseRejectionAssertion(this.value);
  }

  /**
   * 🚫 not - The Opposite Day Feature
   * 
   * 🧠 Mental Model: Like saying "I expect the opposite of what I just said"
   * Returns a special "negated" assertion that flips all the logic
   * 
   * 💡 Use When: You want to assert something is NOT true
   * 🎯 Usage: expect(value).not.toBe(unwantedValue)
   */
  get not() {
    // 🔄 Return a special negated version of our assertion
    const negatedAssertion = new NegatedAssertion(this.value);
    return negatedAssertion;
  }

  /**
   * 🔢 toBeCloseTo() - Floating Point Comparison
   * 
   * 🧠 Mental Model: Like checking if two measurements are "close enough"
   * Perfect for floating point numbers where exact equality is unreliable
   * 
   * 💡 Use When: Comparing numbers with decimal places
   * 🎯 Learning: Floating point math is imprecise!
   * 
   * Examples:
   * ✅ expect(0.1 + 0.2).toBeCloseTo(0.3)     // Avoids floating point errors
   * ✅ expect(Math.PI).toBeCloseTo(3.14, 2)   // Within 2 decimal places
   */
  toBeCloseTo(expected, precision = 2) {
    if (typeof this.value !== 'number' || typeof expected !== 'number') {
      throw new Error(`Expected ${this.value} and ${expected} to be numbers`);
    }
    
    const pass = Math.abs(this.value - expected) < Math.pow(10, -precision) / 2;
    if (!pass) {
      throw new Error(`Expected ${this.value} to be close to ${expected} (precision: ${precision})`);
    }
  }

  /**
   * 📏 toHaveLength() - Length/Size Check
   * 
   * 🧠 Mental Model: Like measuring how long something is
   * Works with anything that has a .length property
   * 
   * 💡 Use When: Checking array sizes, string lengths, etc.
   * 
   * Examples:
   * ✅ expect([1,2,3]).toHaveLength(3)
   * ✅ expect("hello").toHaveLength(5)
   */
  toHaveLength(expected) {
    if (this.value == null || typeof this.value.length !== 'number') {
      throw new Error(`Expected ${this.value} to have a length property`);
    }
    
    if (this.value.length !== expected) {
      throw new Error(`Expected length ${expected}, but got ${this.value.length}`);
    }
  }

  /**
   * 🔑 toHaveProperty() - Object Property Check
   * 
   * 🧠 Mental Model: Like checking if a house has a specific room
   * Can check for nested properties using dot notation
   * 
   * 💡 Use When: Verifying object structure
   * 
   * Examples:
   * ✅ expect({name: 'John'}).toHaveProperty('name')
   * ✅ expect({user: {age: 25}}).toHaveProperty('user.age', 25)
   */
  toHaveProperty(keyPath, value) {
    if (this.value == null) {
      throw new Error(`Expected ${this.value} to have property '${keyPath}'`);
    }
    
    const keys = keyPath.split('.');
    let current = this.value;
    
    for (const key of keys) {
      if (current == null || !Object.prototype.hasOwnProperty.call(current, key)) {
        throw new Error(`Expected ${JSON.stringify(this.value)} to have property '${keyPath}'`);
      }
      current = current[key];
    }
    
    // If value is provided, check it matches
    if (arguments.length > 1 && current !== value) {
      throw new Error(`Expected property '${keyPath}' to be ${value}, but got ${current}`);
    }
  }

  /**
   * 🏗️ toBeInstanceOf() - Constructor/Class Check
   * 
   * 🧠 Mental Model: Like checking what type of vehicle something is
   * Uses the instanceof operator to check constructor
   * 
   * 💡 Use When: Verifying object types, class instances
   * 
   * Examples:
   * ✅ expect(new Date()).toBeInstanceOf(Date)
   * ✅ expect([]).toBeInstanceOf(Array)
   */
  toBeInstanceOf(constructor) {
    if (!(this.value instanceof constructor)) {
      throw new Error(`Expected ${this.value} to be instance of ${constructor.name}`);
    }
  }

  /**
   * 🤷 toBeNaN() - Not a Number Check
   * 
   * 🧠 Mental Model: Like checking if a math calculation went wrong
   * Uses Number.isNaN() for proper NaN detection
   * 
   * 💡 Use When: Verifying invalid number operations
   * 🎯 Learning: NaN !== NaN, so you need special checking!
   */
  toBeNaN() {
    if (!Number.isNaN(this.value)) {
      throw new Error(`Expected ${this.value} to be NaN`);
    }
  }

  /**
   * ⬆️ toBeGreaterThanOrEqual() - Greater Than or Equal Check
   * 
   * 🧠 Mental Model: Like checking if you meet the minimum requirement
   * 
   * Examples:
   * ✅ expect(5).toBeGreaterThanOrEqual(5)
   * ✅ expect(10).toBeGreaterThanOrEqual(5)
   */
  toBeGreaterThanOrEqual(expected) {
    if (this.value < expected) {
      throw new Error(`Expected ${this.value} to be greater than or equal to ${expected}`);
    }
  }

  /**
   * ⬇️ toBeLessThanOrEqual() - Less Than or Equal Check
   * 
   * 🧠 Mental Model: Like checking if you're under the speed limit
   * 
   * Examples:
   * ✅ expect(5).toBeLessThanOrEqual(5)
   * ✅ expect(3).toBeLessThanOrEqual(5)
   */
  toBeLessThanOrEqual(expected) {
    if (this.value > expected) {
      throw new Error(`Expected ${this.value} to be less than or equal to ${expected}`);
    }
  }

  /**
   * 🔒 toStrictEqual() - Stricter Deep Equality
   * 
   * 🧠 Mental Model: Like toEqual but more picky about types
   * Checks for strict equality including property types
   * 
   * 💡 Use When: You want very strict object comparison
   * 
   * Examples:
   * ❌ expect({a: undefined}).toStrictEqual({})  // undefined vs missing
   * ✅ expect({a: 1}).toStrictEqual({a: 1})
   */
  toStrictEqual(expected) {
    if (!this._strictEqual(this.value, expected)) {
      throw new Error(`Expected ${JSON.stringify(this.value)} to strictly equal ${JSON.stringify(expected)}`);
    }
  }

  /**
   * 🔍 Helper for strict equality checking
   */
  _strictEqual(a, b) {
    if (a === b) return true;
    if (a == null || b == null) return a === b;
    if (typeof a !== typeof b) return false;
    
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    
    if (Array.isArray(a)) {
      if (a.length !== b.length) return false;
      return a.every((item, index) => this._strictEqual(item, b[index]));
    }
    
    if (typeof a === 'object') {
      const aKeys = Object.keys(a);
      const bKeys = Object.keys(b);
      
      if (aKeys.length !== bKeys.length) return false;
      return aKeys.every(key => this._strictEqual(a[key], b[key]));
    }
    
    return false;
  }

  /**
   * 📞 toHaveBeenLastCalledWith() - "What was the last thing they said?"
   * 
   * �� Mental Model: Like checking the most recent voicemail message
   * Verifies that the last call to a mock function had specific arguments
   * 
   * 💡 Use When: You care about the final call in a sequence
   */
  toHaveBeenLastCalledWith(...args) {
    if (!this.value || !this.value.mock) {
      throw new Error('toHaveBeenLastCalledWith can only be used with mock functions');
    }
    
    if (this.value.mock.calls.length === 0) {
      throw new Error('Expected function to have been called');
    }
    
    const lastCall = this.value.mock.calls[this.value.mock.calls.length - 1];
    const lastArgs = lastCall.args;
    
    if (lastArgs.length !== args.length || !lastArgs.every((arg, index) => arg === args[index])) {
      throw new Error(`Expected last call to be with ${JSON.stringify(args)}, but was called with ${JSON.stringify(lastArgs)}`);
    }
  }

  /**
   * 🔢 toHaveBeenNthCalledWith() - "What did they say on call number N?"
   * 
   * 🧠 Mental Model: Like checking a specific voicemail by number
   * Verifies that the Nth call (1-indexed) had specific arguments
   * 
   * 💡 Use When: You need to check a specific call in a sequence
   */
  toHaveBeenNthCalledWith(nthCall, ...args) {
    if (!this.value || !this.value.mock) {
      throw new Error('toHaveBeenNthCalledWith can only be used with mock functions');
    }
    
    if (nthCall < 1) {
      throw new Error('nth call index must be greater than 0');
    }
    
    if (this.value.mock.calls.length < nthCall) {
      throw new Error(`Expected function to have been called at least ${nthCall} times, but was called ${this.value.mock.calls.length} times`);
    }
    
    const call = this.value.mock.calls[nthCall - 1]; // Convert to 0-indexed
    const callArgs = call.args;
    
    if (callArgs.length !== args.length || !callArgs.every((arg, index) => arg === args[index])) {
      throw new Error(`Expected call ${nthCall} to be with ${JSON.stringify(args)}, but was called with ${JSON.stringify(callArgs)}`);
    }
  }
}

/**
 * 🙃 NegatedAssertion - The Opposite Day Class
 * 
 * 🧠 Mental Model: Everything works backwards here!
 * When you say "not.toBe(5)", this class makes sure the value is NOT 5
 * 
 * 🎯 Key Insight: This is the "Decorator Pattern" in action!
 * We wrap the original assertion and flip its behavior
 */
class NegatedAssertion {
  constructor(value) {
    this.value = value;
    
    // 🎨 Set up Proxy to handle custom matchers dynamically
    return new Proxy(this, {
      get(target, prop, receiver) {
        // 🔍 Check if it's a built-in method first
        if (prop in target || typeof prop !== 'string') {
          return Reflect.get(target, prop, receiver);
        }
        
        // 🎭 Check if it's a custom matcher
        if (hasCustomMatcher(prop)) {
          return function(...args) {
            const result = executeCustomMatcher(prop, target.value, true, ...args);
            
            // 🎪 Handle the negated result
            if (result.pass) {
              const message = typeof result.message === 'function' 
                ? result.message() 
                : result.message;
              throw new Error(message);
            }
            
            return target; // Allow chaining
          };
        }
        
        // 🚫 Unknown property
        throw new Error(`Unknown negated assertion method: ${prop}`);
      }
    });
  }

  // 🙃 Flipped version of toBe - passes when values are DIFFERENT
  toBe(expected) {
    if (this.value === expected) {
      throw new Error(`Expected ${this.value} not to be ${expected}`);
    }
  }

  // 🙃 Flipped version of toEqual - passes when structures are DIFFERENT  
  toEqual(expected) {
    if (JSON.stringify(this.value) === JSON.stringify(expected)) {
      throw new Error(`Expected ${JSON.stringify(this.value)} not to equal ${JSON.stringify(expected)}`);
    }
  }

  // 🙃 Flipped version of toBeCalled - passes when function was NOT called
  toBeCalled() {
    if (!this.value || !this.value.mock) {
      throw new Error('toBeCalled can only be used with mock functions');
    }
    if (this.value.mock.calls.length > 0) {
      throw new Error('Expected function not to be called');
    }
  }

  // 🙃 Flipped version of toBeCalledWith - passes when function was NOT called with these args
  toBeCalledWith(...args) {
    if (!this.value || !this.value.mock) {
      throw new Error('toBeCalledWith can only be used with mock functions');
    }
    
    const hasCall = this.value.mock.calls.some(call => 
      call.args.length === args.length && 
      call.args.every((arg, index) => arg === args[index])
    );
    
    if (hasCall) {
      throw new Error(`Expected function not to be called with ${JSON.stringify(args)}`);
    }
  }

  // 🎭 Aliases for Jest compatibility
  toHaveBeenCalled() { return this.toBeCalled(); }
  toHaveBeenCalledWith(...args) { return this.toBeCalledWith(...args); }

  // 🔢 Negated toBeCloseTo
  toBeCloseTo(expected, precision = 2) {
    if (typeof this.value !== 'number' || typeof expected !== 'number') {
      throw new Error(`Expected ${this.value} and ${expected} to be numbers`);
    }
    
    const pass = Math.abs(this.value - expected) < Math.pow(10, -precision) / 2;
    if (pass) {
      throw new Error(`Expected ${this.value} not to be close to ${expected} (precision: ${precision})`);
    }
  }

  // 📏 Negated toHaveLength
  toHaveLength(expected) {
    if (this.value == null || typeof this.value.length !== 'number') {
      throw new Error(`Expected ${this.value} to have a length property`);
    }
    
    if (this.value.length === expected) {
      throw new Error(`Expected length not to be ${expected}, but got ${this.value.length}`);
    }
  }

  // 🔑 Negated toHaveProperty
  toHaveProperty(keyPath, value) {
    if (this.value == null) {
      return; // null/undefined doesn't have the property, so negation passes
    }
    
    const keys = keyPath.split('.');
    let current = this.value;
    
    for (const key of keys) {
      if (current == null || !Object.prototype.hasOwnProperty.call(current, key)) {
        return; // Property doesn't exist, so negation passes
      }
      current = current[key];
    }
    
    // If we get here, property exists
    if (arguments.length === 1) {
      throw new Error(`Expected ${JSON.stringify(this.value)} not to have property '${keyPath}'`);
    }
    
    // If value is provided and matches, fail
    if (current === value) {
      throw new Error(`Expected property '${keyPath}' not to be ${value}`);
    }
  }

  // 🏗️ Negated toBeInstanceOf
  toBeInstanceOf(constructor) {
    if (this.value instanceof constructor) {
      throw new Error(`Expected ${this.value} not to be instance of ${constructor.name}`);
    }
  }

  // 🤷 Negated toBeNaN
  toBeNaN() {
    if (Number.isNaN(this.value)) {
      throw new Error(`Expected ${this.value} not to be NaN`);
    }
  }

  // ⬆️ Negated toBeGreaterThanOrEqual
  toBeGreaterThanOrEqual(expected) {
    if (this.value >= expected) {
      throw new Error(`Expected ${this.value} not to be greater than or equal to ${expected}`);
    }
  }

  // ⬇️ Negated toBeLessThanOrEqual
  toBeLessThanOrEqual(expected) {
    if (this.value <= expected) {
      throw new Error(`Expected ${this.value} not to be less than or equal to ${expected}`);
    }
  }

  // 🔒 Negated toStrictEqual
  toStrictEqual(expected) {
    // Reuse the main assertion's helper method
    const mainAssertion = new Assertion(this.value);
    if (mainAssertion._strictEqual(this.value, expected)) {
      throw new Error(`Expected ${JSON.stringify(this.value)} not to strictly equal ${JSON.stringify(expected)}`);
    }
  }

  // 🎭 Aliases for Jest compatibility
  toHaveBeenCalled() { return this.toBeCalled(); }
  toHaveBeenCalledWith(...args) { return this.toBeCalledWith(...args); }

  // 🔢 Negated toHaveBeenLastCalledWith
  toHaveBeenLastCalledWith(...args) {
    if (!this.value || !this.value.mock) {
      throw new Error('toHaveBeenLastCalledWith can only be used with mock functions');
    }
    
    if (this.value.mock.calls.length === 0) {
      return; // No calls means it wasn't called with anything, so negation passes
    }
    
    const lastCall = this.value.mock.calls[this.value.mock.calls.length - 1];
    const lastArgs = lastCall.args;
    
    if (lastArgs.length === args.length && lastArgs.every((arg, index) => arg === args[index])) {
      throw new Error(`Expected last call not to be with ${JSON.stringify(args)}`);
    }
  }

  // 🔢 Negated toHaveBeenNthCalledWith
  toHaveBeenNthCalledWith(nthCall, ...args) {
    if (!this.value || !this.value.mock) {
      throw new Error('toHaveBeenNthCalledWith can only be used with mock functions');
    }
    
    if (nthCall < 1) {
      throw new Error('nth call index must be greater than 0');
    }
    
    if (this.value.mock.calls.length < nthCall) {
      return; // Not enough calls means this specific call didn't happen, so negation passes
    }
    
    const call = this.value.mock.calls[nthCall - 1]; // Convert to 0-indexed
    const callArgs = call.args;
    
    if (callArgs.length === args.length && callArgs.every((arg, index) => arg === args[index])) {
      throw new Error(`Expected call ${nthCall} not to be with ${JSON.stringify(args)}`);
    }
  }
}

/**
 * 💥 PromiseRejectionAssertion - Promise Rejection Tester
 * 
 * 🧠 Mental Model: Like a specialist critic who only reviews failures
 * Specifically designed to test that promises reject with specific errors
 * 
 * 🎯 Usage: await expect(badPromise).rejects.toThrow('error message')
 */
class PromiseRejectionAssertion {
  constructor(promise) {
    this.promise = promise;
  }

  /**
   * 💥 toThrow() - Check that promise rejects with specific error
   */
  async toThrow(expectedMessage) {
    try {
      await this.promise;
      throw new Error('Expected promise to reject, but it resolved');
    } catch (error) {
      if (expectedMessage !== undefined) {
        if (typeof expectedMessage === 'string') {
          if (!error.message.includes(expectedMessage)) {
            throw new Error(`Expected promise to reject with message containing "${expectedMessage}", but got "${error.message}"`);
          }
        } else if (expectedMessage instanceof RegExp) {
          if (!expectedMessage.test(error.message)) {
            throw new Error(`Expected promise to reject with message matching ${expectedMessage}, but got "${error.message}"`);
          }
        } else if (typeof expectedMessage === 'function') {
          if (!(error instanceof expectedMessage)) {
            throw new Error(`Expected promise to reject with ${expectedMessage.name}, but got ${error.constructor.name}`);
          }
        }
      }
      // Promise rejected as expected
    }
  }

  /**
   * 🎯 toBe() - Check that promise rejects with exact error
   */
  async toBe(expectedError) {
    try {
      await this.promise;
      throw new Error('Expected promise to reject, but it resolved');
    } catch (error) {
      if (error !== expectedError) {
        throw new Error(`Expected promise to reject with ${expectedError}, but got ${error}`);
      }
    }
  }

  /**
   * 🔄 toEqual() - Check that promise rejects with structurally equal error
   */
  async toEqual(expectedError) {
    try {
      await this.promise;
      throw new Error('Expected promise to reject, but it resolved');
    } catch (error) {
      if (JSON.stringify(error) !== JSON.stringify(expectedError)) {
        throw new Error(`Expected promise to reject with ${JSON.stringify(expectedError)}, but got ${JSON.stringify(error)}`);
      }
    }
  }

  /**
   * 🏗️ toBeInstanceOf() - Check that promise rejects with specific error type
   */
  async toBeInstanceOf(expectedErrorClass) {
    try {
      await this.promise;
      throw new Error('Expected promise to reject, but it resolved');
    } catch (error) {
      if (!(error instanceof expectedErrorClass)) {
        throw new Error(`Expected promise to reject with ${expectedErrorClass.name}, but got ${error.constructor.name}`);
      }
    }
  }
} 