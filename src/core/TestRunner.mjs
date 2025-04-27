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
  describe(name, fn) {
    // 📋 Add this scene to our master script
    this.suites.push({ name, fn });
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
  it(name, fn) {
    // 🚫 Safety check - make sure we're in a scene (describe block)
    if (!this.currentSuite) {
      throw new Error('Test case must be inside a test suite');
    }
    
    // 📝 Add this performance to the current scene's actor list
    this.currentSuite.tests = this.currentSuite.tests || [];
    this.currentSuite.tests.push({ name, fn });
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
    // 🎨 Set the stage with beautiful styling
    console.log('\n\x1b[1m🎭 Running Tests\x1b[0m\n');

    // 🎬 Main show loop - perform each scene
    for (const suite of this.suites) {
      // 🎯 Director focuses on this scene
      this.currentSuite = suite;
      this.currentSuite.tests = [];  // 📝 Fresh actor list for this scene
      
      // 📖 Read the script - this executes the describe() function
      // which will call it() to register all the test actors
      // 💡 Learning: This is "lazy evaluation" - we define tests just-in-time!
      suite.fn();

      // 🎬 Announce the scene
      console.log(`\x1b[1m🎭 Running suite: ${suite.name}\x1b[0m`);
      
      // 🏁 Set up the stage (beforeAll hook)
      if (suite.beforeAll) {
        console.log('🏁 Before all tests');
        await suite.beforeAll();
      }

      // 👥 Time for each actor to perform
      for (const test of suite.tests) {
        this.currentTest = test;  // 🎯 Director focuses on this actor
        this.total++;             // 📊 Count this performance

        console.log(`  \x1b[1m🎯 Running test: ${test.name}\x1b[0m`);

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
          console.log('  \x1b[32m✅ Passed\x1b[0m');

        } catch (error) {
          // ❌ Something went wrong in the performance
          this.failed++;
          console.log(`  \x1b[31m❌ Failed: ${error.message}\x1b[0m`);
        }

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

      console.log(''); // 📝 Visual separator between suites
    }

    // 📊 Final reviews - how did our show go?
    console.log('\x1b[1m📊 Test Summary\x1b[0m');
    console.log(`📝 Total: ${this.total}`);
    console.log(`\x1b[32m✅ Passed: ${this.passed}\x1b[0m`);
    console.log(`\x1b[31m❌ Failed: ${this.failed}\x1b[0m`);
    console.log('');

    // 🚪 Exit with proper code for CI/CD systems
    // 💡 Learning: Exit codes are how programs communicate success/failure
    if (this.failed > 0) {
      process.exit(1);  // 🚨 Non-zero = something failed
    }
    // 🎉 If we get here, all tests passed! (exit code 0 = success)
  }
}