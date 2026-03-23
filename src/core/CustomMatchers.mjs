/**
 * 🎨 Custom Matchers - The Playwright's Toolkit
 * 
 * 🧠 Mental Model: Think of this as a theater where:
 * - 🎭 Custom Matchers = Specialized critics with unique expertise
 * - 📝 Matcher Registry = The guild directory of all available critics
 * - 🎪 Matcher Functions = Individual review methodologies
 * - 📋 Results = Standardized review reports
 * 
 * 🎯 Core Philosophy: "Let users create their own specialized assertions"
 * Domain-specific matchers make tests read like natural language!
 */

/**
 * 🏛️ CustomMatcherRegistry - The Guild Directory
 * 
 * 🧠 Mental Model: Like a guild that maintains a registry of all specialized critics.
 * Each critic (matcher) has their own area of expertise and review methodology.
 * 
 * 💡 Learning: This uses the "Registry Pattern" to manage dynamic functionality!
 */
class CustomMatcherRegistry {
  constructor() {
    // 📋 Registry of all custom matchers
    this.matchers = new Map();
  }

  /**
   * 📝 Register a new custom matcher
   * 
   * @param {string} name - The matcher name (e.g., 'toBeValidEmail')
   * @param {Function} matcherFn - The matcher implementation
   */
  register(name, matcherFn) {
    if (typeof matcherFn !== 'function') {
      throw new Error(`Custom matcher '${name}' must be a function`);
    }
    
    this.matchers.set(name, matcherFn);
  }

  /**
   * 🔍 Check if a matcher exists
   */
  has(name) {
    return this.matchers.has(name);
  }

  /**
   * 🎭 Get a matcher function
   */
  get(name) {
    return this.matchers.get(name);
  }

  /**
   * 🎪 Execute a custom matcher
   * 
   * @param {string} name - Matcher name
   * @param {*} received - The actual value being tested
   * @param {boolean} isNegated - Whether this is a .not assertion
   * @param {...*} args - Additional arguments passed to the matcher
   */
  execute(name, received, isNegated = false, ...args) {
    const matcher = this.matchers.get(name);
    if (!matcher) {
      throw new Error(`Unknown matcher: ${name}`);
    }

    // 🎬 Execute the matcher with proper context
    const result = matcher.call({
      isNot: isNegated,
      promise: '', // For future async matcher support
      equals: (a, b) => JSON.stringify(a) === JSON.stringify(b), // Helper function
      utils: {
        printReceived: (value) => `Received: ${JSON.stringify(value)}`,
        printExpected: (value) => `Expected: ${JSON.stringify(value)}`,
        matcherHint: (name, received = 'received', expected = 'expected') => 
          `expect(${received}).${isNegated ? 'not.' : ''}${name}(${expected})`
      }
    }, received, ...args);

    // 🔍 Validate the result format
    if (!result || typeof result !== 'object') {
      throw new Error(`Matcher '${name}' must return an object with 'pass' and 'message' properties`);
    }

    if (typeof result.pass !== 'boolean') {
      throw new Error(`Matcher '${name}' must return a 'pass' boolean property`);
    }

    if (typeof result.message !== 'function' && typeof result.message !== 'string') {
      throw new Error(`Matcher '${name}' must return a 'message' function or string`);
    }

    return result;
  }

  /**
   * 🧹 Clear all custom matchers (useful for testing)
   */
  clear() {
    this.matchers.clear();
  }

  /**
   * 📊 Get registry stats
   */
  getStats() {
    return {
      count: this.matchers.size,
      names: Array.from(this.matchers.keys())
    };
  }
}

// 🏛️ Global registry instance
const customMatcherRegistry = new CustomMatcherRegistry();

/**
 * 🎨 extend() - Add Custom Matchers to the Theater
 * 
 * 🧠 Mental Model: Like hiring new specialized critics for the theater.
 * Each critic brings their own expertise and review style.
 * 
 * 💡 Use When: You need domain-specific assertions that make tests more readable
 * 
 * @param {Object} matchers - Object containing matcher name -> function pairs
 * 
 * Example:
 * ```javascript
 * expect.extend({
 *   toBeValidEmail(received) {
 *     const pass = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(received);
 *     return {
 *       pass,
 *       message: () => pass 
 *         ? `Expected ${received} not to be a valid email`
 *         : `Expected ${received} to be a valid email`
 *     };
 *   }
 * });
 * ```
 */
export function extend(matchers) {
  if (!matchers || typeof matchers !== 'object') {
    throw new Error('expect.extend() requires an object of matchers');
  }

  // 📝 Register each matcher
  for (const [name, matcherFn] of Object.entries(matchers)) {
    if (typeof matcherFn !== 'function') {
      throw new Error(`Matcher '${name}' must be a function`);
    }

    customMatcherRegistry.register(name, matcherFn);
  }
}

/**
 * 🔍 hasCustomMatcher() - Check if a custom matcher exists
 */
export function hasCustomMatcher(name) {
  return customMatcherRegistry.has(name);
}

/**
 * 🎭 executeCustomMatcher() - Execute a custom matcher
 */
export function executeCustomMatcher(name, received, isNegated = false, ...args) {
  return customMatcherRegistry.execute(name, received, isNegated, ...args);
}

/**
 * 📊 getCustomMatcherStats() - Get registry statistics
 */
export function getCustomMatcherStats() {
  return customMatcherRegistry.getStats();
}

/**
 * 🧹 clearCustomMatchers() - Clear all custom matchers (for testing)
 */
export function clearCustomMatchers() {
  customMatcherRegistry.clear();
}

// 🎨 Export the registry for advanced use cases
export { customMatcherRegistry }; 