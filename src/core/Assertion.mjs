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
export class Assertion {
  constructor(value) {
    // 🎭 The "performance" we're about to review
    this.value = value;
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
   * 💥 rejects() - "Does this promise deliver bad news?"
   * 
   * 🧠 Mental Model: Like expecting a pizza delivery to fail
   * Tests that a promise rejects (fails) with an optional expected error
   * 
   * 💡 Use When: Testing error handling in async operations
   * 🎯 Usage: await expect(badPromise).rejects.toBe(expectedError)
   */
  async rejects(expected) {
    if (!this.value || typeof this.value.then !== 'function') {
      throw new Error('rejects can only be used with promises');
    }
    
    try {
      await this.value;
      // 😱 The promise resolved when we expected it to reject
      throw new Error('Expected promise to reject, but it resolved');
    } catch (error) {
      // ✅ Good! The promise rejected as expected
      // 🔍 If an expected error was provided, check it matches
      if (expected !== undefined && error !== expected) {
        throw new Error(`Expected promise to reject with ${expected}, but got ${error}`);
      }
    }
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
} 