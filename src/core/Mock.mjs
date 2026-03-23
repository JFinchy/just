/**
 * 🎭 Mock System - The Props Department
 * 
 * 🧠 Mental Model: Think of this as a movie props department where:
 * - 🎪 Mock Functions = Versatile actors who can play any role
 * - 🕵️ Spies = Hidden cameras watching real actors
 * - ⏰ Timer Mocks = Time machines that control the flow of time
 * - 📹 Call Tracking = Recording equipment that captures every performance
 * 
 * 🎯 Core Philosophy: "Control your environment to test effectively"
 * By replacing real functions with fakes, we can control exactly what happens!
 */

/**
 * 🏛️ MockRegistry - The Central Registry
 * 
 * 🧠 Mental Model: Like a movie studio's talent agency that:
 * - 📋 Keeps track of all actors (mocks) currently working
 * - 🔄 Can reset all actors between scenes (clearAllMocks)
 * - 🎭 Can replace actors completely (resetAllMocks)
 * - 🏠 Can send everyone home (restoreAllMocks)
 * 
 * 💡 Learning: This is the "Registry Pattern" for managing global state!
 */
class MockRegistry {
  constructor() {
    // 📋 Registry of all active mocks
    this.mocks = new Set();
    // 🕵️ Registry of all active spies
    this.spies = new Map(); // Map<object, Map<property, originalValue>>
    // 📊 Global call order tracking
    this.globalCallOrder = 0;
  }

  /**
   * 📝 Register a new mock
   */
  registerMock(mock) {
    this.mocks.add(mock);
  }

  /**
   * 🗑️ Unregister a mock
   */
  unregisterMock(mock) {
    this.mocks.delete(mock);
  }

  /**
   * 🕵️ Register a spy
   */
  registerSpy(object, property, originalValue) {
    if (!this.spies.has(object)) {
      this.spies.set(object, new Map());
    }
    this.spies.get(object).set(property, originalValue);
  }

  /**
   * 🧹 clearAllMocks() - Clear call history but keep implementations
   * 
   * 🧠 Mental Model: Like erasing the actors' memory of past performances
   * but letting them keep their current roles and scripts
   */
  clearAllMocks() {
    this.mocks.forEach(mock => mock.mockClear());
    this.globalCallOrder = 0;
  }

  /**
   * 🔄 resetAllMocks() - Reset to default state but keep registrations
   * 
   * 🧠 Mental Model: Like giving all actors amnesia and removing their scripts,
   * but they're still available for new roles
   */
  resetAllMocks() {
    this.mocks.forEach(mock => mock.mockReset());
    this.globalCallOrder = 0;
  }

  /**
   * 🏠 restoreAllMocks() - Restore original implementations
   * 
   * 🧠 Mental Model: Like sending all the replacement actors home
   * and bringing back the original cast
   */
  restoreAllMocks() {
    // Restore all spies
    this.spies.forEach((properties, object) => {
      properties.forEach((originalDescriptor, property) => {
        // Use defineProperty to properly restore getters/setters/properties
        Object.defineProperty(object, property, originalDescriptor);
      });
    });
    
    // Clear spy registry
    this.spies.clear();
    
    // Clear mock registry (spies can't be "restored" after this)
    this.mocks.clear();
    
    this.globalCallOrder = 0;
  }

  /**
   * 🔢 Get next call order number
   */
  getNextCallOrder() {
    return ++this.globalCallOrder;
  }
}

// 🏛️ Global registry instance
const mockRegistry = new MockRegistry();

// Expose the mock registry globally for integration with jest functions
globalThis.__mockRegistry = mockRegistry;

/**
 * 🎪 Mock Class - The Versatile Actor
 * 
 * 🧠 Mental Model: Like a theater actor who can:
 * - 🎭 Play any character (mockImplementation)
 * - 📝 Memorize lines (mockReturnValue) 
 * - 📹 Remember every performance (call tracking)
 * - 🔄 Reset between shows (mockReset)
 * - 🏷️ Have a stage name (mockName)
 * 
 * 💡 Learning: This uses the "Test Double" pattern - a fake that stands in for the real thing!
 */
export class Mock {
  constructor(implementation) {
    // 🎬 The script this mock actor will follow (can be changed later)
    this.implementation = implementation;
    
    // 🏷️ The actor's stage name (useful for debugging)
    this.mockName = 'mock';
    
    // 🎭 Queue of one-time implementations (for "once" methods)
    this.onceImplementations = [];
    
    // 📊 The actor's performance record - tracks everything!
    this.mock = {
      calls: [],              // 📞 Every time the function was called
      instances: [],          // 🏗️ Every time it was used as a constructor
      invocationCallOrder: [], // 🔢 The order of calls (for complex scenarios)
      results: [],            // 📈 What the function returned each time
      lastCall: null,         // 📝 Most recent call (for convenience)
      getMockName: () => this.mockName  // 🏷️ Get the actor's name
    };

    // 📋 Register this mock with the global registry
    mockRegistry.registerMock(this);
  }

  /**
   * 🎭 getMockFn() - Create the Actual Mock Function
   * 
   * 🧠 Mental Model: Like creating a robot actor that:
   * - 📹 Records everything it does
   * - 🎬 Follows its script (implementation)
   * - 🏷️ Knows its own name
   * - 🔧 Can be reprogrammed at any time
   * 
   * 🎯 This is where the magic happens - we return a function that looks normal
   * but secretly tracks everything and can be controlled!
   */
  getMockFn() {
    // 🎬 The actual function that will be called
    const mockFn = (...args) => {
      // 📹 Record this performance with global call order
      const callOrder = mockRegistry.getNextCallOrder();
      const call = { 
        args, 
        timestamp: Date.now(),
        callOrder  // 🔢 Global sequence number across all mocks
      };
      this.mock.calls.push(call);
      this.mock.lastCall = call;
      this.mock.invocationCallOrder.push(callOrder);

      let result;
      try {
        // 🎭 Check for one-time implementations first
        if (this.onceImplementations.length > 0) {
          const onceImpl = this.onceImplementations.shift(); // Use and remove first one
          result = onceImpl(...args);
        } else if (this.implementation) {
          // 🎬 Follow the main script if we have one
          result = this.implementation(...args);
        }
        
        // 📊 Record successful result
        const mockResult = { type: 'return', value: result };
        this.mock.results.push(mockResult);
        
        return result;
      } catch (error) {
        // 💥 Record if the performance failed
        const mockResult = { type: 'throw', value: error };
        this.mock.results.push(mockResult);
        throw error;
      }
    };

    // 🎪 Give our actor superpowers! Add all the mock methods
    mockFn.mock = this.mock;                    // 📊 Access to performance history
    mockFn.mockClear = this.mockClear.bind(this);           // 🧹 Clear history
    mockFn.mockReset = this.mockReset.bind(this);           // 🔄 Full reset
    mockFn.mockRestore = this.mockRestore.bind(this);       // 🎭 Back to original
    mockFn.mockImplementation = this.mockImplementation.bind(this);  // 📝 New script
    mockFn.mockReturnValue = this.mockReturnValue.bind(this);        // 🎯 Fixed response
    mockFn.mockResolvedValue = this.mockResolvedValue.bind(this);    // ✅ Promise success
    mockFn.mockRejectedValue = this.mockRejectedValue.bind(this);    // ❌ Promise failure
    
    // 🎭 One-time methods
    mockFn.mockImplementationOnce = this.mockImplementationOnce.bind(this);  // 🎭 One-time script
    mockFn.mockReturnValueOnce = this.mockReturnValueOnce.bind(this);        // 🎯 One-time response
    mockFn.mockResolvedValueOnce = this.mockResolvedValueOnce.bind(this);    // ✅ One-time success
    mockFn.mockRejectedValueOnce = this.mockRejectedValueOnce.bind(this);    // ❌ One-time failure
    
    // 🏷️ Name management - fixed the binding issue!
    mockFn.mockName = (name) => {
      this.mockName = name;
      return mockFn;  // 🔗 Return self for chaining
    };
    mockFn.getMockName = () => this.mockName;

    return mockFn;
  }

  /**
   * 🧹 mockClear() - Clean the Stage
   * 
   * 🧠 Mental Model: Like clearing the actor's memory of recent performances
   * Removes all call history but keeps the actor's current script
   * 
   * 💡 Use When: You want to test multiple scenarios with the same mock
   */
  mockClear() {
    this.mock.calls = [];
    this.mock.instances = [];
    this.mock.invocationCallOrder = [];
    this.mock.results = [];
    this.mock.lastCall = null;
  }

  /**
   * 🔄 mockReset() - Factory Reset
   * 
   * 🧠 Mental Model: Like wiping the actor's memory AND removing their script
   * Clears everything and removes any custom implementation
   * 
   * 💡 Use When: You want a completely fresh mock for the next test
   */
  mockReset() {
    this.mockClear();
    this.implementation = undefined;
    this.onceImplementations = []; // Clear one-time implementations
    
    // 🔄 Create a completely fresh mock object
    this.mock = {
      calls: [],
      instances: [],
      invocationCallOrder: [],
      results: [],
      lastCall: null,
      getMockName: () => this.mockName
    };
  }

  /**
   * 🎭 mockRestore() - Back to Normal
   * 
   * 🧠 Mental Model: Like telling an understudy to step down and let the real actor return
   * For now, this just resets, but in a real system it would restore the original function
   * 
   * 💡 Use When: You're done testing and want the real function back
   */
  mockRestore() {
    this.mockReset();
  }

  /**
   * 📝 mockImplementation() - Give the Actor a New Script
   * 
   * 🧠 Mental Model: Like handing an actor a completely new script to follow
   * The mock will now execute this function instead of its default behavior
   * 
   * 💡 Use When: You need the mock to do something specific
   */
  mockImplementation(fn) {
    this.implementation = fn;
    return this.getMockFn();
  }

  /**
   * 🎯 mockReturnValue() - Always Say the Same Line
   * 
   * 🧠 Mental Model: Like telling an actor to always deliver the same line
   * No matter what, this mock will always return this exact value
   * 
   * 💡 Use When: You need predictable, simple responses
   */
  mockReturnValue(value) {
    return this.mockImplementation(() => value);
  }

  /**
   * ✅ mockResolvedValue() - Always Deliver Good News
   * 
   * 🧠 Mental Model: Like a messenger who always brings good news
   * This mock will always return a resolved promise with this value
   * 
   * 💡 Use When: Testing async code that should succeed
   */
  mockResolvedValue(value) {
    return this.mockImplementation(() => Promise.resolve(value));
  }

  /**
   * ❌ mockRejectedValue() - Always Deliver Bad News  
   * 
   * 🧠 Mental Model: Like a messenger who always brings bad news
   * This mock will always return a rejected promise with this error
   * 
   * 💡 Use When: Testing error handling in async code
   */
  mockRejectedValue(value) {
    return this.mockImplementation(() => Promise.reject(value));
  }

  /**
   * 🎭 mockImplementationOnce() - One-Time Performance
   * 
   * 🧠 Mental Model: Like an understudy who performs just once
   * This implementation will be used for the next call only, then discarded
   * 
   * 💡 Use When: You need different behavior for sequential calls
   */
  mockImplementationOnce(fn) {
    this.onceImplementations.push(fn);
    return this.getMockFn();
  }

  /**
   * 🎯 mockReturnValueOnce() - Say One Line Once
   * 
   * 🧠 Mental Model: Like an actor who delivers one specific line, then forgets it
   * This value will be returned for the next call only
   * 
   * 💡 Use When: Testing sequences with different return values
   */
  mockReturnValueOnce(value) {
    return this.mockImplementationOnce(() => value);
  }

  /**
   * ✅ mockResolvedValueOnce() - One-Time Good News
   * 
   * 🧠 Mental Model: Like a messenger who brings good news just once
   * This resolved promise will be returned for the next call only
   * 
   * 💡 Use When: Testing async sequences with different outcomes
   */
  mockResolvedValueOnce(value) {
    return this.mockImplementationOnce(() => Promise.resolve(value));
  }

  /**
   * ❌ mockRejectedValueOnce() - One-Time Bad News
   * 
   * 🧠 Mental Model: Like a messenger who brings bad news just once
   * This rejected promise will be returned for the next call only
   * 
   * 💡 Use When: Testing error recovery in async sequences
   */
  mockRejectedValueOnce(value) {
    return this.mockImplementationOnce(() => Promise.reject(value));
  }
}

/**
 * 🕵️ spyOn() - Install Hidden Cameras
 * 
 * 🧠 Mental Model: Like putting a hidden camera on a real actor
 * The actor still performs normally, but we record everything they do!
 * 
 * 🎯 Key Difference from Mocks:
 * - Mock = Fake actor replacing the real one
 * - Spy = Hidden camera watching the real actor
 * 
 * 💡 Use When: You want to watch real functions without changing their behavior
 * 
 * @param {Object} object - The stage (object) where the actor performs
 * @param {string} methodName - The actor's name (method) to watch
 */
export function spyOn(object, methodName) {
  // 🎭 Find the real actor
  const originalMethod = object[methodName];
  
  // 🚫 Safety check - make sure they exist and can perform
  if (typeof originalMethod !== 'function') {
    throw new Error(`Cannot spy on ${methodName} because it is not a function`);
  }

  // 📋 Register this spy with the global registry for cleanup
  mockRegistry.registerSpy(object, methodName, originalMethod);

  // 🎪 Create a spy that can act like the original with proper context binding
  const mock = new Mock(function(...args) {
    return originalMethod.apply(this, args);
  });
  const mockFn = mock.getMockFn();
  
  // 🎭 Special restoration ability - put the real actor back
  mockFn.mockRestore = () => {
    object[methodName] = originalMethod;
    // 🗑️ Remove from spy registry since it's manually restored
    const spyProps = mockRegistry.spies.get(object);
    if (spyProps) {
      spyProps.delete(methodName);
      if (spyProps.size === 0) {
        mockRegistry.spies.delete(object);
      }
    }
  };

  // 🔄 Replace the real actor with our spy
  object[methodName] = mockFn;
  
  return mockFn;  // 📹 Return the spy for inspection
}

/**
 * 👁️ spyOnProperty() - Watch Property Access
 * 
 * 🧠 Mental Model: Like putting a security camera on a safe
 * Every time someone tries to access the property, we record it!
 * 
 * 💡 Use When: You need to watch property getters/setters
 * 🎯 Advanced Feature: This gets into JavaScript property descriptors
 * 
 * @param {Object} object - The building (object) with the safe
 * @param {string} propertyName - The safe (property) to watch
 */
export function spyOnProperty(object, propertyName) {
  // 🔍 Get the original safe's configuration
  let descriptor = Object.getOwnPropertyDescriptor(object, propertyName);
  
  // Check prototype chain if not found on the object itself
  if (!descriptor) {
    let proto = Object.getPrototypeOf(object);
    while (proto && !descriptor) {
      descriptor = Object.getOwnPropertyDescriptor(proto, propertyName);
      proto = Object.getPrototypeOf(proto);
    }
  }
  
  if (!descriptor) {
    throw new Error(`Cannot spy on ${propertyName} because it does not exist`);
  }

  // 📋 Register this property spy with the global registry
  mockRegistry.registerSpy(object, propertyName, descriptor);

  // 📦 Remember the original lock mechanisms
  const originalGetter = descriptor.get;
  const originalSetter = descriptor.set;

  // 🎪 Create a spy for the getter
  const mock = new Mock();
  const mockFn = mock.getMockFn();

  // 🔄 If there was a getter, make our spy use it with proper context
  if (originalGetter) {
    mockFn.mockImplementation(function() {
      return originalGetter.apply(this, arguments);
    });
  }

  // 🔒 Install our spy as the new lock mechanism
  Object.defineProperty(object, propertyName, {
    get: mockFn,        // 👁️ Our spy watches access
    set: originalSetter, // 🔧 Keep original setter
    configurable: true   // 🔄 Allow restoration later
  });

  // 🎭 Restoration ability - put the original lock back
  mockFn.mockRestore = () => {
    Object.defineProperty(object, propertyName, descriptor);
    // 🗑️ Remove from spy registry since it's manually restored
    const spyProps = mockRegistry.spies.get(object);
    if (spyProps) {
      spyProps.delete(propertyName);
      if (spyProps.size === 0) {
        mockRegistry.spies.delete(object);
      }
    }
  };

  return mockFn;
}

/**
 * ⏰ MockTimers - The Time Machine
 * 
 * 🧠 Mental Model: Like having a TARDIS that lets you:
 * - ⏸️ Pause time
 * - ⏩ Fast-forward through boring parts  
 * - 🎬 Control when things happen
 * - 📅 Fake what day it is
 * 
 * 🎯 Why This Matters: Real timers make tests:
 * - 🐌 Slow (waiting for actual timeouts)
 * - 🎲 Flaky (timing issues)
 * - 🚫 Hard to test edge cases
 * 
 * With mock timers, tests run instantly and predictably!
 */
export class MockTimers {
  constructor() {
    // 📋 Our fake timer registry
    this.timers = new Map();
    
    // 🕰️ Our fake "current time"
    this.now = Date.now();
    
    // 💾 Backup of the real timer functions (so we can restore them)
    this.originalDate = globalThis.Date;
    this.originalSetTimeout = globalThis.setTimeout;
    this.originalClearTimeout = globalThis.clearTimeout;
    this.originalSetInterval = globalThis.setInterval;
    this.originalClearInterval = globalThis.clearInterval;
  }

  /**
   * 📅 mockDate() - Fake the Calendar
   * 
   * 🧠 Mental Model: Like replacing all the clocks in a building with fake ones
   * Now when code asks "what time is it?", they get our fake time!
   * 
   * 💡 Use When: Testing time-sensitive code without waiting
   */
  mockDate() {
    const timers = this;  // 📝 Capture 'this' for use in the class
    
    // 🎭 Create a fake Date class
    globalThis.Date = class extends Date {
      constructor(...args) {
        if (args.length === 0) {
          // 🕰️ No arguments = "what time is it now?"
          super(timers.now);
        } else {
          // 📅 Arguments provided = specific date
          super(...args);
        }
      }

      static now() {
        return timers.now;  // 🎯 Always return our fake time
      }
    };
    
    // 🔧 Also override the static method
    globalThis.Date.now = () => this.now;
  }

  /**
   * ⏰ mockTimers() - Control Time Itself
   * 
   * 🧠 Mental Model: Like being the director of a play who controls when scenes happen
   * Instead of real timers, we create fake ones we can control manually
   * 
   * 💡 Use When: Testing setTimeout, setInterval without actually waiting
   */
  mockTimers() {
    // 🎭 Replace setTimeout with our fake version
    globalThis.setTimeout = (callback, delay) => {
      const id = Symbol();  // 🏷️ Unique identifier for this timer
      this.timers.set(id, {
        callback,
        delay,
        type: 'timeout',
        time: this.now + delay  // 📅 When this should fire
      });
      return id;
    };

    // 🗑️ Fake clearTimeout
    globalThis.clearTimeout = (id) => {
      this.timers.delete(id);
    };

    // 🔄 Fake setInterval
    globalThis.setInterval = (callback, delay) => {
      const id = Symbol();
      this.timers.set(id, {
        callback,
        delay,
        type: 'interval',
        time: this.now + delay
      });
      return id;
    };

    // 🗑️ Fake clearInterval
    globalThis.clearInterval = (id) => {
      this.timers.delete(id);
    };
  }

  /**
   * ⏩ advanceTimersByTime() - Fast Forward Time
   * 
   * 🧠 Mental Model: Like pressing fast-forward on a movie
   * We jump ahead in time and trigger any timers that should have fired
   * 
   * 💡 Use When: You want to see what happens after X milliseconds
   * 🎯 This is the MAGIC method that makes timer testing instant!
   */
  advanceTimersByTime(ms) {
    this.now += ms;  // 🚀 Jump forward in time
    this.runTimers(); // 🏃 Run any timers that should fire
  }

  /**
   * 🏃 runTimers() - Execute Due Timers
   * 
   * 🧠 Mental Model: Like checking a schedule and doing all overdue tasks
   * Looks at all our fake timers and fires the ones that should have happened
   * 
   * 🔍 Learning: This shows how real JavaScript engines work internally!
   */
  runTimers() {
    const now = this.now;
    
    // 🔍 Check each timer to see if it's time to fire
    for (const [id, timer] of this.timers) {
      if (timer.time <= now) {
        // 🎬 Time to perform!
        timer.callback();
        
        if (timer.type === 'timeout') {
          // ⏰ One-time timer - remove it
          this.timers.delete(id);
        } else if (timer.type === 'interval') {
          // 🔄 Repeating timer - schedule next occurrence
          timer.time = now + timer.delay;
        }
      }
    }
  }

  /**
   * 🔄 restore() - Back to Reality
   * 
   * 🧠 Mental Model: Like waking up from a time-travel dream
   * Put all the real timer functions back and clear our fake ones
   * 
   * 💡 Use When: Test is done and you want normal time back
   */
  restore() {
    // 🔄 Restore all the original functions
    globalThis.Date = this.originalDate;
    globalThis.setTimeout = this.originalSetTimeout;
    globalThis.clearTimeout = this.originalClearTimeout;
    globalThis.setInterval = this.originalSetInterval;
    globalThis.clearInterval = this.originalClearInterval;
    
    // 🧹 Clear our fake timers
    this.timers.clear();
  }
}

// 🏛️ Export MockRegistry functionality for global mock management
export const globalMockRegistry = {
  clearAllMocks: () => mockRegistry.clearAllMocks(),
  resetAllMocks: () => mockRegistry.resetAllMocks(), 
  restoreAllMocks: () => mockRegistry.restoreAllMocks(),
  getGlobalCallOrder: () => mockRegistry.globalCallOrder,
  getMockCount: () => mockRegistry.mocks.size,
  getSpyCount: () => {
    let spyCount = 0;
    mockRegistry.spies.forEach(props => spyCount += props.size);
    return spyCount;
  }
}; 