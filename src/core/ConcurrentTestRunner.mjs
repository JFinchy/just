/**
 * 🎪 ConcurrentTestRunner - The Grand Theater Director
 * 
 * 🧠 Mental Model: Think of this as a master director who:
 * - 🎭 Coordinates multiple stages (worker threads) simultaneously
 * - 📋 Distributes scripts (test files) across the cast (workers)
 * - 🎬 Orchestrates parallel performances for maximum efficiency
 * - 📊 Collects and presents unified results from all performances
 * 
 * 🎯 Core Philosophy: "Parallel execution for exponential speed gains"
 * Why run one test at a time when you can run many simultaneously?
 */

import { WorkerPool } from './WorkerPool.mjs';
import { TestDiscovery } from './TestDiscovery.mjs';
import { TestReporter } from './TestReporter.mjs';

/**
 * 🎪 ConcurrentTestRunner - The Master Orchestrator
 * 
 * 🧠 Mental Model: Like a symphony conductor managing multiple orchestras.
 * Each orchestra (worker) plays their part (test file) simultaneously,
 * creating a harmonious and efficient performance.
 * 
 * 💡 Learning: This implements the "Parallel Execution Pattern"!
 */
export class ConcurrentTestRunner {
  constructor(options = {}) {
    // ⚙️ Configuration
    this.options = {
      maxWorkers: options.maxWorkers,
      concurrency: options.concurrency !== false, // Default: true
      timeout: options.timeout || 30000,           // 30 seconds default
      verbose: options.verbose || false,
      pattern: options.pattern || '**/*.test.{js,mjs}',
      rootDir: options.rootDir || process.cwd(),
      ...options
    };
    
    // 🎭 Core components
    this.workerPool = null;
    this.testDiscovery = new TestDiscovery(this.options);
    this.reporter = new TestReporter(this.options);
    
    // 📊 Results tracking
    this.results = {
      testFiles: [],
      totalTests: 0,
      passedTests: 0,
      failedTests: 0,
      skippedTests: 0,
      duration: 0,
      startTime: null,
      endTime: null,
      success: false
    };
    
    // 🎯 Progress tracking
    this.progressCallbacks = [];
  }

  /**
   * 🚀 run() - Start the Grand Performance
   * 
   * Orchestrates the entire parallel test execution process.
   * Like a conductor raising their baton to begin the symphony.
   */
  async run(testPaths = []) {
    this.results.startTime = Date.now();
    
    try {
      console.log('🎪 Starting Concurrent Test Execution...\n');
      
      // 🔍 Discover all test files
      const testFiles = await this.discoverTests(testPaths);
      
      if (testFiles.length === 0) {
        console.log('🤔 No test files found');
        return this.finalizeResults();
      }
      
      // 🎭 Initialize the worker pool
      await this.initializeWorkerPool();
      
      // 🎬 Execute tests concurrently
      await this.executeTestsConcurrently(testFiles);
      
      // 📊 Generate final report
      return this.finalizeResults();
      
    } catch (error) {
      console.error('🚨 Concurrent test execution failed:', error);
      this.results.success = false;
      return this.finalizeResults();
      
    } finally {
      // 🧹 Clean up resources
      await this.cleanup();
    }
  }

  /**
   * 🔍 discoverTests() - Scout for Performances
   * 
   * Discovers all test files to be executed.
   * Like scouting venues for the grand tour.
   */
  async discoverTests(testPaths = []) {
    console.log('🔍 Discovering test files...');
    
    const testFiles = await this.testDiscovery.discover(testPaths);
    
    console.log(`📋 Found ${testFiles.length} test files:`);
    testFiles.forEach((file, index) => {
      console.log(`  ${index + 1}. ${file}`);
    });
    console.log();
    
    return testFiles;
  }

  /**
   * 🎭 initializeWorkerPool() - Assemble the Cast
   * 
   * Sets up the worker pool for parallel execution.
   */
  async initializeWorkerPool() {
    if (!this.options.concurrency) {
      console.log('🐌 Concurrency disabled - running in sequential mode');
      return;
    }
    
    this.workerPool = new WorkerPool({
      maxWorkers: this.options.maxWorkers
    });
    
    // 📊 Set up progress tracking
    this.workerPool.onProgress = (progress) => {
      this.notifyProgress(progress);
    };
    
    this.workerPool.onTaskComplete = (result) => {
      this.processTaskResult(result);
    };
    
    this.workerPool.onError = (error) => {
      console.error('🚨 Worker error:', error);
    };
    
    await this.workerPool.initialize();
  }

  /**
   * 🎬 executeTestsConcurrently() - The Grand Performance
   * 
   * Executes all tests using the worker pool.
   * Like conducting multiple orchestras simultaneously.
   */
  async executeTestsConcurrently(testFiles) {
    if (!this.options.concurrency || !this.workerPool) {
      // 🐌 Sequential execution fallback
      return await this.executeTestsSequentially(testFiles);
    }
    
    console.log(`🎬 Executing ${testFiles.length} test files concurrently...\n`);
    
    // 📋 Create tasks from test files
    const tasks = testFiles.map((filePath, index) => ({
      type: 'TEST_FILE',
      name: `test-file-${index}`,
      filePath,
      timeout: this.options.timeout
    }));
    
    // 🎭 Execute all tasks in parallel
    const results = await this.workerPool.execute(tasks);
    
    // 📊 Process all results
    results.forEach(result => {
      if (result.success) {
        this.aggregateTestResults(result);
      } else {
        this.handleFailedFile(result);
      }
    });
  }

  /**
   * 🐌 executeTestsSequentially() - Fallback Performance
   * 
   * Executes tests one at a time when concurrency is disabled.
   */
  async executeTestsSequentially(testFiles) {
    console.log(`🐌 Executing ${testFiles.length} test files sequentially...\n`);
    
    for (const filePath of testFiles) {
      try {
        console.log(`🎯 Running: ${filePath}`);
        
        // Import and run the test file directly
        const { pathToFileURL } = await import('url');
        const fileUrl = pathToFileURL(filePath).href;
        
        // Reset globals for clean state
        global.currentTestSuite = null;
        
        // Import the test file (this registers tests)
        await import(fileUrl);
        
        // The tests are already executed during import
        // In a real implementation, we'd capture the results
        
      } catch (error) {
        console.error(`❌ Failed to execute ${filePath}:`, error);
        this.results.failedTests++;
      }
    }
  }

  /**
   * 📊 processTaskResult() - Process Individual Performance
   * 
   * Processes results from a completed task.
   */
  processTaskResult(result) {
    if (result.success) {
      this.aggregateTestResults(result);
      console.log(`✅ ${result.filePath} - ${result.stats.passed}/${result.stats.total} passed`);
    } else {
      this.handleFailedFile(result);
      console.log(`❌ ${result.filePath} - Failed to execute`);
    }
  }

  /**
   * 📈 aggregateTestResults() - Collect Performance Metrics
   * 
   * Aggregates results from successful test executions.
   */
  aggregateTestResults(result) {
    this.results.testFiles.push({
      filePath: result.filePath,
      success: true,
      stats: result.stats,
      results: result.results
    });
    
    // 📊 Update totals
    this.results.totalTests += result.stats.total || 0;
    this.results.passedTests += result.stats.passed || 0;
    this.results.failedTests += result.stats.failed || 0;
    this.results.skippedTests += result.stats.skipped || 0;
  }

  /**
   * ❌ handleFailedFile() - Handle Performance Failures
   * 
   * Handles files that failed to execute.
   */
  handleFailedFile(result) {
    this.results.testFiles.push({
      filePath: result.filePath,
      success: false,
      error: result.error
    });
    
    // Count as one failed test
    this.results.totalTests += 1;
    this.results.failedTests += 1;
  }

  /**
   * 📊 notifyProgress() - Broadcast Progress Updates
   * 
   * Notifies registered callbacks of execution progress.
   */
  notifyProgress(progress) {
    // 🛡️ Ensure we have valid progress data
    if (!progress || typeof progress !== 'object') {
      return;
    }
    
    // 🔢 Calculate percentage if not provided
    if (typeof progress.percentage !== 'number' && progress.completed !== undefined && progress.total !== undefined) {
      progress.percentage = progress.total > 0 ? (progress.completed / progress.total) * 100 : 0;
    }
    
    if (this.options.verbose && progress.percentage !== undefined) {
      console.log(`📊 Progress: ${progress.completed || 0}/${progress.total || 0} (${progress.percentage.toFixed(1)}%)`);
    }
    
    this.progressCallbacks.forEach(callback => {
      try {
        callback(progress);
      } catch (error) {
        console.error('❌ Progress callback error:', error);
      }
    });
  }

  /**
   * 📋 finalizeResults() - Final Performance Review
   * 
   * Finalizes and returns the complete test results.
   */
  finalizeResults() {
    this.results.endTime = Date.now();
    this.results.duration = this.results.endTime - this.results.startTime;
    this.results.success = this.results.failedTests === 0;
    
    // 📊 Generate comprehensive report
    this.reporter.generateReport(this.results);
    
    return this.results;
  }

  /**
   * 🧹 cleanup() - Strike the Set
   * 
   * Cleans up resources after execution.
   */
  async cleanup() {
    if (this.workerPool) {
      await this.workerPool.shutdown();
      this.workerPool = null;
    }
  }

  /**
   * 📊 onProgress() - Subscribe to Progress Updates
   * 
   * Registers a callback for progress updates.
   */
  onProgress(callback) {
    this.progressCallbacks.push(callback);
  }

  /**
   * ⚙️ getConfiguration() - Show the Setup
   * 
   * Returns the current configuration.
   */
  getConfiguration() {
    return {
      ...this.options,
      workerCount: this.workerPool?.activeWorkers || 0,
      concurrencyEnabled: this.options.concurrency && !!this.workerPool
    };
  }
} 