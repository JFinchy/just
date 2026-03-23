#!/usr/bin/env node

/**
 * 🎪 Concurrent Test Runner CLI - The Theater Manager's Command Center
 * 
 * 🧠 Mental Model: Think of this as the theater manager's control panel:
 * - 🎛️ Configures the entire production (test execution settings)
 * - 🎭 Coordinates all performers (worker threads and test files)
 * - 📊 Monitors the show in real-time (progress updates)
 * - 📋 Presents final reviews (comprehensive reports)
 * 
 * 🎯 Core Philosophy: "One command to rule them all"
 * Simple interface for maximum testing power!
 */

import { ConcurrentTestRunner } from '../core/ConcurrentTestRunner.mjs';
import { cpus } from 'os';
import { resolve } from 'path';

/**
 * 🎯 parseArguments() - Decode the Director's Instructions
 * 
 * Parses command line arguments into configuration options.
 */
function parseArguments() {
  const args = process.argv.slice(2);
  const options = {
    // 🎭 Default configuration
    maxWorkers: Math.max(1, cpus().length - 1),
    concurrency: true,
    verbose: false,
    pattern: '**/*.test.{js,mjs}',
    rootDir: process.cwd(),
    timeout: 30000,
    outputFile: null,
    format: 'console',
    colors: true
  };
  
  const testPaths = [];
  
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    switch (arg) {
      case '--workers':
      case '-w':
        options.maxWorkers = parseInt(args[++i]) || options.maxWorkers;
        break;
      
      case '--no-concurrency':
      case '--sequential':
        options.concurrency = false;
        break;
      
      case '--verbose':
      case '-v':
        options.verbose = true;
        break;
      
      case '--pattern':
      case '-p':
        options.pattern = args[++i];
        break;
      
      case '--timeout':
      case '-t':
        options.timeout = parseInt(args[++i]) || options.timeout;
        break;
      
      case '--output':
      case '-o':
        options.outputFile = args[++i];
        break;
      
      case '--format':
      case '-f':
        options.format = args[++i];
        break;
      
      case '--no-colors':
        options.colors = false;
        break;
      
      case '--help':
      case '-h':
        showHelp();
        process.exit(0);
        break;
      
      default:
        if (!arg.startsWith('-')) {
          testPaths.push(arg);
        }
        break;
    }
  }
  
  return { options, testPaths };
}

/**
 * 📖 showHelp() - The User Manual
 * 
 * Displays comprehensive help information.
 */
function showHelp() {
  console.log(`
🎪 Just Test Framework - Concurrent Test Runner

🎯 USAGE:
  npx just-concurrent [options] [test-paths...]

🎛️ OPTIONS:
  -w, --workers <number>     Number of worker threads (default: CPU cores - 1)
  --no-concurrency          Run tests sequentially instead of parallel
  -v, --verbose             Show detailed output
  -p, --pattern <pattern>   Glob pattern for test files (default: **/*.test.{js,mjs})
  -t, --timeout <ms>        Timeout per test file in milliseconds (default: 30000)
  -o, --output <file>       Save report to file
  -f, --format <format>     Report format: console, json, junit, tap (default: console)
  --no-colors               Disable colored output
  -h, --help                Show this help

📂 EXAMPLES:
  npx just-concurrent                              # Run all tests with auto-detected workers
  npx just-concurrent --workers 4                 # Use 4 worker threads
  npx just-concurrent tests/                       # Run tests in specific directory
  npx just-concurrent --pattern "**/*.spec.js"    # Custom test pattern
  npx just-concurrent --verbose --output report.json --format json
  npx just-concurrent --no-concurrency            # Sequential execution

🎭 FEATURES:
  ⚡ Parallel test execution using worker threads
  📊 Real-time progress reporting  
  🎯 Smart test file discovery
  📋 Comprehensive failure analysis
  ⏱️ Performance metrics and timing
  🎨 Beautiful, colored output
  💾 Multiple report formats

🎪 PERFORMANCE:
  The concurrent runner typically provides 2-4x speed improvement over sequential
  execution, depending on your CPU cores and test complexity.

🛠️ TROUBLESHOOTING:
  - Use --no-concurrency if tests have shared state issues
  - Increase --timeout for slow test files
  - Use --verbose for detailed debugging information
  `);
}

/**
 * 🎪 main() - Start the Show
 * 
 * Main entry point for the concurrent test runner.
 */
async function main() {
  const startTime = Date.now();
  
  try {
    // 🎯 Parse command line arguments
    const { options, testPaths } = parseArguments();
    
    // 🎭 Show configuration
    console.log('🎪 Just Test Framework - Concurrent Runner');
    console.log(`⚙️  Configuration:`);
    console.log(`   Workers: ${options.concurrency ? options.maxWorkers : 1} (concurrency: ${options.concurrency})`);
    console.log(`   Pattern: ${options.pattern}`);
    console.log(`   Root: ${options.rootDir}`);
    console.log(`   Timeout: ${options.timeout}ms`);
    
    if (testPaths.length > 0) {
      console.log(`   Paths: ${testPaths.join(', ')}`);
    }
    console.log();
    
    // 🚀 Create and run the concurrent test runner
    const runner = new ConcurrentTestRunner(options);
    
    // 📊 Set up progress monitoring
    if (options.verbose) {
      runner.onProgress((progress) => {
        // 🛡️ Safe percentage handling
        const percentage = progress.percentage !== undefined ? progress.percentage : 0;
        console.log(`📊 Progress: ${progress.completed || 0}/${progress.total || 0} (${percentage.toFixed(1)}%)`);
      });
    }
    
    // 🎬 Execute all tests
    const results = await runner.run(testPaths);
    
    // 🎯 Determine exit code
    const exitCode = results.success ? 0 : 1;
    
    // ⏱️ Show total execution time
    const totalTime = Date.now() - startTime;
    console.log(`\n⏱️  Total execution time: ${formatDuration(totalTime)}`);
    
    // 📈 Show performance improvement estimate
    if (options.concurrency && results.testFiles.length > 1) {
      const estimatedSequentialTime = results.testFiles.reduce((sum, file) => {
        return sum + (file.stats?.duration || 0);
      }, 0);
      
      if (estimatedSequentialTime > totalTime) {
        const improvement = ((estimatedSequentialTime - totalTime) / estimatedSequentialTime * 100).toFixed(1);
        console.log(`🚀 Estimated performance improvement: ${improvement}% faster than sequential`);
      }
    }
    
    process.exit(exitCode);
    
  } catch (error) {
    console.error('💥 Fatal error:', error.message);
    
    if (process.env.DEBUG) {
      console.error(error.stack);
    }
    
    process.exit(1);
  }
}

/**
 * ⏱️ formatDuration() - Human-Readable Time
 */
function formatDuration(ms) {
  if (ms < 1000) {
    return `${ms}ms`;
  } else if (ms < 60000) {
    return `${(ms / 1000).toFixed(2)}s`;
  } else {
    const minutes = Math.floor(ms / 60000);
    const seconds = ((ms % 60000) / 1000).toFixed(2);
    return `${minutes}m ${seconds}s`;
  }
}

// 🎭 Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Received interrupt signal, shutting down gracefully...');
  process.exit(130);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Received termination signal, shutting down gracefully...');
  process.exit(143);
});

// 🚀 Start the show!
main().catch(error => {
  console.error('💥 Unexpected error:', error);
  process.exit(1);
}); 