/**
 * 🎬 TestRunner - The Theater Director
 * 
 * 🧠 Mental Model: Think of this as a theater director who:
 * - 📋 Keeps a script of all scenes (test suites)
 * - 👥 Manages actors (test functions) 
 * - ⏰ Controls timing with cues (hooks)
 * - 📝 Reviews performances (collects results)
 * - 🎭 Orchestrates the entire show (test execution)
 * 
 * 🔍 Learning Note: This is the "brain" of our test runner!
 */

export class TestRunner {
  constructor() {
    // 📚 Our "script" - collection of all test suites to perform
    this.suites = [];
    
    // 🎯 Current context - what scene/actor we're working with right now
    this.currentSuite = null;    // 🎭 Which scene is being rehearsed
    this.currentTest = null;     // 👤 Which actor is performing
    
    // 📊 Performance metrics - our review scores
    this.passed = 0;    // ✅ How many performances went well
    this.failed = 0;    // ❌ How many had problems  
    this.total = 0;     // 📝 Total number of performances
  }

  /**
   * 📝 describe() - Register a New Scene (Test Suite)
   * 
   * 🎭 Like a director saying "Let's rehearse the dinner scene"
   * This doesn't RUN the scene yet, just adds it to our script!
   * 
   * 💡 Learning: This is using the "Registration Pattern"
   * - We collect all the test definitions first
   * - Then execute them later in a controlled way
   */
  describe(name, fn, options = {}) {
    // 📋 Add this scene to our master script with options
    this.suites.push({ name, fn, ...options });
  }

  /**
   * 🎯 it() - Register an Actor's Performance (Test Case)
   * 
   * 🎭 Like saying "In this scene, the hero should save the day"
   * This registers what should happen, but doesn't perform it yet!
   * 
   * 🚨 Important: Must be called INSIDE a describe() block
   * (Can't have actors without a scene!)
   */
  it(name, fn, options = {}) {
    // 🚫 Safety check - make sure we're in a scene (describe block)
    if (!this.currentSuite) {
      throw new Error('Test case must be inside a test suite');
    }
    
    // 📝 Add this performance to the current scene's actor list with options
    this.currentSuite.tests = this.currentSuite.tests || [];
    this.currentSuite.tests.push({ name, fn, ...options });
  }

  // 🚫 Skip variants - "Sorry, this actor called in sick!"
  skip(name, fn) {
    if (this.currentSuite) {
      // it.skip()
      this.it(name, fn, { skip: true });
    } else {
      // describe.skip() 
      this.describe(name, fn, { skip: true });
    }
  }

  // ⭐ Only variants - "Only this actor/scene performs tonight!"
  only(name, fn) {
    if (this.currentSuite) {
      // it.only()
      this.it(name, fn, { only: true });
    } else {
      // describe.only()
      this.describe(name, fn, { only: true });
    }
  }

  // 📝 Todo variant - "This actor is still learning their lines"
  todo(name) {
    if (!this.currentSuite) {
      throw new Error('Todo test must be inside a test suite');
    }
    this.currentSuite.tests = this.currentSuite.tests || [];
    this.currentSuite.tests.push({ name, fn: null, todo: true });
  }

  /**
   * 🏁 beforeAll() - Setup Before the Show Starts
   * 
   * 🎭 Like setting up the stage, lighting, and props before ANY actor performs
   * Runs ONCE before all tests in this suite
   * 
   * 💡 Use Case: Database setup, expensive initialization
   */
  beforeAll(fn) {
    if (!this.currentSuite) {
      throw new Error('Before all hook must be inside a test suite');
    }
    this.currentSuite.beforeAll = fn;
  }

  /**
   * 🏁 afterAll() - Cleanup After the Show Ends  
   * 
   * 🎭 Like cleaning up the stage after ALL performances are done
   * Runs ONCE after all tests in this suite complete
   * 
   * 💡 Use Case: Database cleanup, closing connections
   */
  afterAll(fn) {
    if (!this.currentSuite) {
      throw new Error('After all hook must be inside a test suite');
    }
    this.currentSuite.afterAll = fn;
  }

  /**
   * 🔄 beforeEach() - Prepare Before Each Performance
   * 
   * 🎭 Like an actor getting into costume before EACH scene
   * Runs before EVERY individual test
   * 
   * 💡 Use Case: Reset state, create fresh test data
   * 🎯 Key Insight: Ensures test isolation!
   */
  beforeEach(fn) {
    if (!this.currentSuite) {
      throw new Error('Before each hook must be inside a test suite');
    }
    this.currentSuite.beforeEach = fn;
  }

  /**
   * 🧹 afterEach() - Cleanup After Each Performance
   * 
   * 🎭 Like an actor removing costume after EACH scene
   * Runs after EVERY individual test
   * 
   * 💡 Use Case: Clear mocks, reset state, cleanup
   * 🎯 Key Insight: Prevents test pollution!
   */
  afterEach(fn) {
    if (!this.currentSuite) {
      throw new Error('After each hook must be inside a test suite');
    }
    this.currentSuite.afterEach = fn;
  }

  /**
   * 🎬 run() - ACTION! Start the Entire Show
   * 
   * 🎭 This is where the magic happens! The director calls "Action!"
   * and the entire theatrical production comes to life.
   * 
   * 🔄 Execution Flow:
   * 1. 🎨 Setup stage (styling)
   * 2. 🎭 For each scene (suite):
   *    a. 📝 Read the script (execute suite function to collect tests)
   *    b. 🏁 Set up stage (beforeAll)
   *    c. 👥 For each actor (test):
   *       - 🎭 Get in costume (beforeEach)  
   *       - 🎯 Perform! (run test)
   *       - ✅/❌ Review performance (collect results)
   *       - 🧹 Change out of costume (afterEach)
   *    d. 🏁 Clean up stage (afterAll)
   * 3. 📊 Write reviews (final reporting)
   */
  async run() {
    // 📊 Initialize results structure
    const results = {
      suites: [],
      summary: {
        total: 0,
        passed: 0,
        failed: 0,
        skipped: 0
      }
    };
    
    // Reset counters
    this.total = 0;
    this.passed = 0;
    this.failed = 0;

    // 🎨 Set the stage with beautiful styling
    console.log('\n\x1b[1m🎭 Running Tests\x1b[0m\n');

    // 🎯 Check if we have any "only" suites - if so, run only those
    const onlySuites = this.suites.filter(suite => suite.only);
    const suitesToRun = onlySuites.length > 0 ? onlySuites : this.suites;

    // 🎬 Main show loop - perform each scene
    for (const suite of suitesToRun) {
      // 🚫 Skip this entire suite if marked as skip
      if (suite.skip) {
        console.log(`\x1b[33m⏭️  Skipping suite: ${suite.name}\x1b[0m`);
        continue;
      }

      // 🎯 Director focuses on this scene
      this.currentSuite = suite;
      this.currentSuite.tests = [];  // 📝 Fresh actor list for this scene
      
      // 📖 Read the script - this executes the describe() function
      // which will call it() to register all the test actors
      // 💡 Learning: This is "lazy evaluation" - we define tests just-in-time!
      suite.fn();

      // 📊 Initialize suite results
      const suiteResult = {
        name: suite.name,
        tests: [],
        stats: {
          total: 0,
          passed: 0,
          failed: 0,
          skipped: 0
        }
      };

      // 🎯 Check if we have any "only" tests in this suite
      const onlyTests = suite.tests.filter(test => test.only);
      const testsToRun = onlyTests.length > 0 ? onlyTests : suite.tests;

      // 🎬 Announce the scene
      console.log(`\x1b[1m🎭 Running suite: ${suite.name}\x1b[0m`);
      
      // 🏁 Set up the stage (beforeAll hook)
      if (suite.beforeAll) {
        console.log('🏁 Before all tests');
        await suite.beforeAll();
      }

      // 👥 Time for each actor to perform
      for (const test of testsToRun) {
        this.currentTest = test;  // 🎯 Director focuses on this actor

        // 📝 Handle todo tests - just announce them
        if (test.todo) {
          console.log(`  \x1b[36m📝 TODO: ${test.name}\x1b[0m`);
          suiteResult.tests.push({
            name: test.name,
            status: 'todo',
            duration: 0
          });
          suiteResult.stats.skipped++;
          continue;
        }

        // 🚫 Skip this test if marked as skip
        if (test.skip) {
          console.log(`  \x1b[33m⏭️  Skipping test: ${test.name}\x1b[0m`);
          suiteResult.tests.push({
            name: test.name,
            status: 'skipped',
            duration: 0
          });
          suiteResult.stats.skipped++;
          continue;
        }

        this.total++;             // 📊 Count this performance
        suiteResult.stats.total++;

        console.log(`  \x1b[1m🎯 Running test: ${test.name}\x1b[0m`);

        const testStartTime = Date.now();
        let testResult = {
          name: test.name,
          status: 'passed',
          duration: 0,
          error: null
        };

        try {
          // 🎭 Actor gets ready (beforeEach)
          if (suite.beforeEach) {
            console.log('🎭 Before each test');
            await suite.beforeEach();
          }

          // 🎬 The main performance! This is where assertions run
          await test.fn();
          
          // ✅ Great performance! 
          this.passed++;
          suiteResult.stats.passed++;
          testResult.status = 'passed';
          console.log('  \x1b[32m✅ Passed\x1b[0m');

        } catch (error) {
          // ❌ Something went wrong in the performance
          this.failed++;
          suiteResult.stats.failed++;
          testResult.status = 'failed';
          testResult.error = {
            message: error.message,
            stack: error.stack
          };
          console.log(`  \x1b[31m❌ Failed: ${error.message}\x1b[0m`);
        }

        testResult.duration = Date.now() - testStartTime;
        suiteResult.tests.push(testResult);

        // 🧹 Actor cleans up (afterEach) - happens regardless of success/failure
        if (suite.afterEach) {
          console.log('🧹 After each test');
          await suite.afterEach();
        }
      }

      // 🏁 Clean up the stage (afterAll hook)
      if (suite.afterAll) {
        console.log('🏁 After all tests');
        await suite.afterAll();
      }

      results.suites.push(suiteResult);
      console.log(''); // 📝 Visual separator between suites
    }

    // 📊 Update final summary
    results.summary.total = this.total;
    results.summary.passed = this.passed;
    results.summary.failed = this.failed;
    results.summary.skipped = results.suites.reduce((sum, suite) => sum + suite.stats.skipped, 0);

    // 📊 Final reviews - how did our show go?
    console.log('\x1b[1m📊 Test Summary\x1b[0m');
    console.log(`📝 Total: ${this.total}`);
    console.log(`\x1b[32m✅ Passed: ${this.passed}\x1b[0m`);
    console.log(`\x1b[31m❌ Failed: ${this.failed}\x1b[0m`);
    console.log('');

    // 🎯 Return results for concurrent execution (don't exit here)
    return results;
  }
}