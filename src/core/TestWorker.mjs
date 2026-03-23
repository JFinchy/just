/**
 * 🎭 TestWorker - The Individual Actor
 * 
 * 🧠 Mental Model: Think of this as a dedicated actor who:
 * - 🎪 Performs on their own stage (isolated worker thread)
 * - 📋 Receives scripts (test files) from the director (main thread)
 * - 🎬 Executes scenes (individual tests) independently
 * - 📞 Reports back results to the director
 * 
 * 🎯 Core Philosophy: "Independent execution with isolated state"
 * Each worker runs in complete isolation to prevent test interference!
 */

import { parentPort, workerData } from 'worker_threads';
import { fileURLToPath, pathToFileURL } from 'url';

/**
 * 🎭 TestWorker - The Dedicated Performer
 * 
 * 🧠 Mental Model: Like a method actor who completely inhabits their role.
 * Each worker is a completely isolated environment that can run tests
 * without interfering with other workers.
 * 
 * 💡 Learning: Worker threads provide true parallelism for CPU-bound tasks!
 */
class TestWorker {
  constructor(workerId) {
    this.workerId = workerId;
    this.currentTask = null;
    
    console.log(`🎭 Worker ${this.workerId} initialized`);
  }

  /**
   * 🎬 executeTask() - Perform the Scene
   * 
   * Executes a test file and returns the results.
   * Like an actor performing their scene on stage.
   */
  async executeTask(task) {
    this.currentTask = task;
    
    try {
      console.log(`🎯 Worker ${this.workerId} executing: ${task.name}`);
      
      // 📊 Send progress update
      this.sendProgress('STARTED', { taskName: task.name });
      
      let result;
      
      switch (task.type) {
        case 'TEST_FILE':
          result = await this.executeTestFile(task);
          break;
        
        case 'TEST_SUITE':
          result = await this.executeTestSuite(task);
          break;
        
        default:
          throw new Error(`Unknown task type: ${task.type}`);
      }
      
      // ✅ Task completed successfully
      this.sendProgress('COMPLETED', { taskName: task.name, result });
      
      parentPort.postMessage({
        type: 'TASK_COMPLETE',
        result: {
          workerId: this.workerId,
          taskName: task.name,
          taskType: task.type,
          ...result
        }
      });
      
    } catch (error) {
      // ❌ Task failed
      console.error(`❌ Worker ${this.workerId} task failed:`, error);
      
      this.sendProgress('FAILED', { taskName: task.name, error: error.message });
      
      parentPort.postMessage({
        type: 'TASK_FAILED',
        error: {
          workerId: this.workerId,
          taskName: task.name,
          message: error.message,
          stack: error.stack
        }
      });
    } finally {
      this.currentTask = null;
    }
  }

  /**
   * 📄 executeTestFile() - Run an Entire Test File
   * 
   * Loads and executes a complete test file.
   * Like performing an entire one-act play.
   */
  async executeTestFile(task) {
    const { filePath } = task;
    const startTime = Date.now();
    
    try {
      // 🔄 Create isolated test environment
      const { TestRunner } = await import('./TestRunner.mjs');
      const testRunner = new TestRunner();
      
      // 🎭 Set up our test framework for this worker
      await this.setupWorkerTestFramework(testRunner);
      
      try {
        // 📂 Convert file path to URL for dynamic import with cache busting
        const fileUrl = pathToFileURL(filePath).href;
        const cacheKey = fileUrl + '?worker=' + this.workerId + '&t=' + Date.now();
        
        // 📋 Before import, register tests will be captured by our framework
        const testCountBefore = testRunner.suites.length;
        
        // 🎭 Import the test file - this will execute the test registration
        await import(cacheKey);
        
        // 📋 Check if we captured any tests
        const testCountAfter = testRunner.suites.length;
        const totalTests = testRunner.suites.reduce((total, suite) => {
          // Suites don't have tests array until after fn() is called
          // We need to call the function to see how many tests it will register
          if (!suite.tests) {
            const originalCurrentSuite = testRunner.currentSuite;
            testRunner.currentSuite = suite;
            suite.tests = [];
            try {
              suite.fn(); // This will populate suite.tests
            } catch (e) {
              // Ignore errors during test discovery
            } finally {
              testRunner.currentSuite = originalCurrentSuite;
            }
          }
          return total + (suite.tests?.length || 0);
        }, 0);
        
        console.log(`📊 Worker ${this.workerId}: Captured ${testCountAfter} test suites with ${totalTests} tests`);
        
        if (testCountAfter === 0) {
          console.log(`⚠️  Worker ${this.workerId}: No tests found in ${filePath}`);
          return {
            success: true,
            filePath,
            results: { suites: [] },
            stats: {
              total: 0,
              passed: 0,
              failed: 0,
              skipped: 0,
              duration: Date.now() - startTime
            }
          };
        }
        
        // 🎬 Run all registered tests
        const results = await testRunner.run();
        
        const duration = Date.now() - startTime;
        
        return {
          success: true,
          filePath,
          results,
          stats: {
            total: results.summary.total,
            passed: results.summary.passed,
            failed: results.summary.failed,
            skipped: results.summary.skipped,
            duration
          }
        };
        
      } finally {
        // 🧹 No cleanup needed for this approach
      }
      
    } catch (error) {
      const duration = Date.now() - startTime;
      
      return {
        success: false,
        filePath,
        error: {
          message: error.message,
          stack: error.stack
        },
        stats: {
          total: 0,
          passed: 0,
          failed: 1,
          skipped: 0,
          duration
        }
      };
    }
  }

  /**
   * 🎯 setupWorkerTestFramework() - Set Up Worker Test Framework
   * 
   * Sets up the test framework environment for this worker.
   */
  async setupWorkerTestFramework(testRunner) {
    // 🎭 Set up assertion and mock systems
    await this.setupAssertionGlobals();
    await this.setupMockGlobals();
    
    // 🎯 Create and store the test framework interface globally
    // This allows imported modules to use our isolated runner
    globalThis.__workerTestRunner = testRunner;
    
    // 🌐 Override global functions as backup
    globalThis.describe = (name, fn, options) => {
      console.log(`🎭 Worker ${this.workerId}: Global describe "${name}"`);
      return testRunner.describe(name, fn, options);
    };
    
    globalThis.it = (name, fn, options) => {
      console.log(`🎯 Worker ${this.workerId}: Global it "${name}"`);
      return testRunner.it(name, fn, options);
    };
    
    globalThis.test = globalThis.it;
    
    // Add skip/only variants
    globalThis.describe.skip = (name, fn) => testRunner.describe(name, fn, { skip: true });
    globalThis.describe.only = (name, fn) => testRunner.describe(name, fn, { only: true });
    globalThis.it.skip = (name, fn) => testRunner.it(name, fn, { skip: true });
    globalThis.it.only = (name, fn) => testRunner.it(name, fn, { only: true });
    globalThis.it.todo = (name) => testRunner.todo(name);
    
    // Hooks
    globalThis.beforeAll = (fn) => testRunner.beforeAll(fn);
    globalThis.afterAll = (fn) => testRunner.afterAll(fn);
    globalThis.beforeEach = (fn) => testRunner.beforeEach(fn);
    globalThis.afterEach = (fn) => testRunner.afterEach(fn);
  }

  /**
   * 🎯 setupTestCapture() - Set Up Test Registration Capture
   * 
   * Creates a comprehensive test capture system that works with imports.
   */
  async setupTestCapture(testRunner) {
    // 🎭 Set up assertion and mock systems first
    await this.setupAssertionGlobals();
    await this.setupMockGlobals();
    
    // 📋 Store original global functions
    const originalGlobals = {
      describe: globalThis.describe,
      it: globalThis.it,
      test: globalThis.test,
      beforeAll: globalThis.beforeAll,
      afterAll: globalThis.afterAll,
      beforeEach: globalThis.beforeEach,
      afterEach: globalThis.afterEach
    };
    
    // 🎯 Override globals with our test runner functions
    globalThis.describe = (name, fn, options) => {
      console.log(`🎭 Worker ${this.workerId}: Registering suite "${name}"`);
      return testRunner.describe(name, fn, options);
    };
    
    globalThis.it = (name, fn, options) => {
      console.log(`🎯 Worker ${this.workerId}: Registering test "${name}"`);
      return testRunner.it(name, fn, options);
    };
    
    globalThis.test = globalThis.it;
    
    // Add skip/only variants
    globalThis.describe.skip = (name, fn) => testRunner.describe(name, fn, { skip: true });
    globalThis.describe.only = (name, fn) => testRunner.describe(name, fn, { only: true });
    globalThis.it.skip = (name, fn) => testRunner.it(name, fn, { skip: true });
    globalThis.it.only = (name, fn) => testRunner.it(name, fn, { only: true });
    globalThis.it.todo = (name) => testRunner.todo(name);
    
    // Hooks
    globalThis.beforeAll = (fn) => testRunner.beforeAll(fn);
    globalThis.afterAll = (fn) => testRunner.afterAll(fn);
    globalThis.beforeEach = (fn) => testRunner.beforeEach(fn);
    globalThis.afterEach = (fn) => testRunner.afterEach(fn);
    
    return { originalGlobals };
  }

  /**
   * 🧹 cleanupTestCapture() - Restore Original Globals
   */
  cleanupTestCapture({ originalGlobals }) {
    Object.keys(originalGlobals).forEach(key => {
      if (originalGlobals[key] !== undefined) {
        globalThis[key] = originalGlobals[key];
      } else {
        delete globalThis[key];
      }
    });
  }

  /**
   * 🌐 setupTestGlobals() - Create Isolated Test Environment
   * 
   * Sets up global test functions that register with our local runner.
   * Like giving an actor their own private stage.
   */
  setupTestGlobals(testRunner) {
    // 📋 Store original globals if they exist
    const originalGlobals = {
      describe: globalThis.describe,
      it: globalThis.it,
      test: globalThis.test,
      expect: globalThis.expect,
      beforeAll: globalThis.beforeAll,
      afterAll: globalThis.afterAll,
      beforeEach: globalThis.beforeEach,
      afterEach: globalThis.afterEach,
      jest: globalThis.jest
    };
    
    // 🎭 Set up our isolated test environment
    // Override globalThis functions that the imported test files will use
    globalThis.describe = (name, fn, options) => testRunner.describe(name, fn, options);
    globalThis.it = (name, fn, options) => testRunner.it(name, fn, options);
    globalThis.test = globalThis.it; // Alias
    
    // 📋 Add skip/only variants
    globalThis.describe.skip = (name, fn) => testRunner.describe(name, fn, { skip: true });
    globalThis.describe.only = (name, fn) => testRunner.describe(name, fn, { only: true });
    globalThis.it.skip = (name, fn) => testRunner.it(name, fn, { skip: true });
    globalThis.it.only = (name, fn) => testRunner.it(name, fn, { only: true });
    globalThis.it.todo = (name) => testRunner.todo(name);
    
    // 🏁 Hooks
    globalThis.beforeAll = (fn) => testRunner.beforeAll(fn);
    globalThis.afterAll = (fn) => testRunner.afterAll(fn);
    globalThis.beforeEach = (fn) => testRunner.beforeEach(fn);
    globalThis.afterEach = (fn) => testRunner.afterEach(fn);
    
    // 🔍 Import assertion and mock systems
    this.setupAssertionGlobals();
    this.setupMockGlobals();
    
    return originalGlobals;
  }

  /**
   * ✅ setupAssertionGlobals() - Set Up Assertion Environment
   */
  async setupAssertionGlobals() {
    try {
      const { Assertion } = await import('./Assertion.mjs');
      const { extend, clearCustomMatchers } = await import('./CustomMatchers.mjs');
      
      globalThis.expect = (value) => new Assertion(value);
      globalThis.expect.extend = extend;
      globalThis.expect.extend.clear = clearCustomMatchers;
    } catch (error) {
      console.warn(`⚠️  Worker ${this.workerId}: Could not set up assertions:`, error.message);
    }
  }

  /**
   * 🎭 setupMockGlobals() - Set Up Mock Environment
   */
  async setupMockGlobals() {
    try {
      const { Mock, spyOn, spyOnProperty } = await import('./Mock.mjs');
      const { ModuleMock } = await import('./ModuleMock.mjs');
      
      // 🎭 Create isolated mock environment
      const moduleMock = new ModuleMock();
      
      globalThis.jest = {
        fn: (implementation) => new Mock(implementation).getMockFn(),
        spyOn,
        spyOnProperty,
        mock: (moduleName, mockExports) => moduleMock.mock(moduleName, mockExports),
        resetAllMocks: () => moduleMock.resetAllMocks(),
        clearAllMocks: () => moduleMock.clearAllMocks(),
        restoreAllMocks: () => moduleMock.restoreAllMocks()
      };
    } catch (error) {
      console.warn(`⚠️  Worker ${this.workerId}: Could not set up mocks:`, error.message);
    }
  }

  /**
   * 🧹 restoreGlobals() - Clean Up Test Environment
   * 
   * Restores the original global state.
   */
  restoreGlobals(originalGlobals) {
    Object.keys(originalGlobals).forEach(key => {
      if (originalGlobals[key] !== undefined) {
        globalThis[key] = originalGlobals[key];
      } else {
        delete globalThis[key];
      }
    });
  }

  /**
   * 🎪 executeTestSuite() - Run a Specific Test Suite
   * 
   * Executes a specific describe block or test suite.
   * Like performing a specific scene from a larger play.
   */
  async executeTestSuite(task) {
    const { suiteName, tests } = task;
    const startTime = Date.now();
    
    try {
      // 🔄 Create isolated environment
      const { TestRunner } = await import('./TestRunner.mjs');
      const testRunner = new TestRunner();
      
      // 🎭 Manually register the tests
      for (const test of tests) {
        if (test.type === 'describe') {
          testRunner.describe(test.name, test.fn, test.options);
        } else if (test.type === 'it') {
          testRunner.it(test.name, test.fn, test.options);
        }
      }
      
      // 🎬 Execute the suite
      const results = await testRunner.run();
      const duration = Date.now() - startTime;
      
      return {
        success: true,
        suiteName,
        results,
        stats: {
          total: testRunner.total,
          passed: testRunner.passed,
          failed: testRunner.failed,
          skipped: 0,
          duration
        }
      };
      
    } catch (error) {
      const duration = Date.now() - startTime;
      
      return {
        success: false,
        suiteName,
        error: {
          message: error.message,
          stack: error.stack
        },
        stats: {
          total: 0,
          passed: 0,
          failed: 1,
          skipped: 0,
          duration
        }
      };
    }
  }

  /**
   * 📊 sendProgress() - Report Rehearsal Progress
   * 
   * Sends progress updates to the main thread.
   */
  sendProgress(status, data = {}) {
    parentPort.postMessage({
      type: 'PROGRESS',
      data: {
        workerId: this.workerId,
        status,
        timestamp: Date.now(),
        ...data
      }
    });
  }

  /**
   * 🧹 shutdown() - Exit the Stage
   * 
   * Gracefully shuts down the worker.
   */
  shutdown() {
    console.log(`🧹 Worker ${this.workerId} shutting down...`);
    
    // Clean up any resources
    // Clear any global state that might have been set
    
    // Exit the worker thread
    process.exit(0);
  }
}

// 🎭 Initialize the worker when this script is run
if (parentPort) {
  const worker = new TestWorker(workerData.workerId);
  
  // 📞 Listen for messages from the main thread
  parentPort.on('message', async (message) => {
    switch (message.type) {
      case 'EXECUTE_TASK':
        await worker.executeTask(message.task);
        break;
      
      case 'SHUTDOWN':
        worker.shutdown();
        break;
      
      default:
        console.log(`🤔 Worker ${worker.workerId} received unknown message:`, message);
    }
  });
  
  // 🎭 Report that we're ready
  parentPort.postMessage({
    type: 'WORKER_READY',
    workerId: worker.workerId
  });
  
} else {
  console.error('❌ TestWorker must be run as a worker thread');
  process.exit(1);
} 