/**
 * 📊 TestReporter - The Theater Critic & Reviewer
 * 
 * 🧠 Mental Model: Think of this as a professional critic who:
 * - 📝 Writes comprehensive reviews (detailed reports)
 * - 🎯 Analyzes performances (test results analysis)
 * - 📈 Tracks trends and metrics (success rates, timing)
 * - 🏆 Highlights outstanding performances (successes and failures)
 * 
 * 🎯 Core Philosophy: "Clear, actionable feedback for continuous improvement"
 * Great reports help teams understand what happened and how to improve!
 */

import { relative } from 'path';
import { writeFile } from 'fs/promises';

/**
 * 📊 TestReporter - The Master Critic
 * 
 * 🧠 Mental Model: Like a theater critic who attends every show and
 * writes detailed reviews that help both audiences and performers
 * understand the quality and areas for improvement.
 * 
 * 💡 Learning: This implements the "Reporter Pattern" for flexible output!
 */
export class TestReporter {
  constructor(options = {}) {
    // ⚙️ Configuration
    this.options = {
      verbose: options.verbose || false,
      outputFile: options.outputFile || null,
      format: options.format || 'console', // console, json, junit, tap
      showPassedTests: options.showPassedTests || false,
      showSkippedTests: options.showSkippedTests || true,
      showFailureDetails: options.showFailureDetails !== false,
      rootDir: options.rootDir || process.cwd(),
      colors: options.colors !== false,
      ...options
    };
    
    // 🎨 Color codes for console output
    this.colors = {
      reset: '\x1b[0m',
      bright: '\x1b[1m',
      dim: '\x1b[2m',
      red: '\x1b[31m',
      green: '\x1b[32m',
      yellow: '\x1b[33m',
      blue: '\x1b[34m',
      magenta: '\x1b[35m',
      cyan: '\x1b[36m',
      white: '\x1b[37m'
    };
  }

  /**
   * 📋 generateReport() - The Grand Review
   * 
   * Generates a comprehensive report of test execution results.
   * Like writing the definitive review of the entire theater season.
   */
  generateReport(results) {
    console.log('\n' + '='.repeat(80));
    console.log(this.colorize('🎭 TEST EXECUTION REPORT', 'bright'));
    console.log('='.repeat(80));
    
    // 📊 Executive Summary
    this.generateSummary(results);
    
    // 📄 File-by-file breakdown
    if (this.options.verbose || results.failedTests > 0) {
      this.generateDetailedResults(results);
    }
    
    // ❌ Failure analysis
    if (results.failedTests > 0) {
      this.generateFailureAnalysis(results);
    }
    
    // ⏱️ Performance metrics
    this.generatePerformanceMetrics(results);
    
    // 🎯 Final verdict
    this.generateFinalVerdict(results);
    
    // 💾 Save to file if requested
    if (this.options.outputFile) {
      this.saveReportToFile(results);
    }
  }

  /**
   * 📊 generateSummary() - Executive Summary
   * 
   * Generates a high-level summary of results.
   */
  generateSummary(results) {
    console.log('\n📊 SUMMARY');
    console.log('-'.repeat(40));
    
    const successRate = results.totalTests > 0 
      ? ((results.passedTests / results.totalTests) * 100).toFixed(1)
      : '0.0';
    
    console.log(`📁 Test Files: ${results.testFiles.length}`);
    console.log(`🧪 Total Tests: ${results.totalTests}`);
    console.log(`${this.colorize('✅ Passed:', 'green')} ${results.passedTests}`);
    console.log(`${this.colorize('❌ Failed:', 'red')} ${results.failedTests}`);
    console.log(`${this.colorize('⏭️  Skipped:', 'yellow')} ${results.skippedTests}`);
    console.log(`📈 Success Rate: ${this.colorize(successRate + '%', successRate === '100.0' ? 'green' : 'yellow')}`);
    console.log(`⏱️  Duration: ${this.formatDuration(results.duration)}`);
  }

  /**
   * 📄 generateDetailedResults() - File-by-File Review
   * 
   * Generates detailed results for each test file.
   */
  generateDetailedResults(results) {
    console.log('\n📄 DETAILED RESULTS');
    console.log('-'.repeat(40));
    
    for (const fileResult of results.testFiles) {
      this.generateFileReport(fileResult);
    }
  }

  /**
   * 📝 generateFileReport() - Individual File Review
   * 
   * Generates a report for a single test file.
   */
  generateFileReport(fileResult) {
    const fileName = relative(this.options.rootDir, fileResult.filePath);
    
    if (fileResult.success) {
      const stats = fileResult.stats;
      const status = stats.failed > 0 ? '❌' : '✅';
      const statusColor = stats.failed > 0 ? 'red' : 'green';
      
      console.log(`\n${this.colorize(status + ' ' + fileName, statusColor)}`);
      console.log(`   Tests: ${stats.total} | Passed: ${stats.passed} | Failed: ${stats.failed} | Skipped: ${stats.skipped}`);
      console.log(`   Duration: ${this.formatDuration(stats.duration)}`);
      
      // 🎯 Show individual test results if verbose or has failures
      if (this.options.verbose || stats.failed > 0) {
        this.generateTestList(fileResult.results);
      }
      
    } else {
      console.log(`\n${this.colorize('💥 ' + fileName, 'red')}`);
      console.log(`   ${this.colorize('ERROR: ' + fileResult.error.message, 'red')}`);
    }
  }

  /**
   * 📋 generateTestList() - Individual Test Results
   * 
   * Lists individual test results within a file.
   */
  generateTestList(testResults) {
    if (!testResults || !testResults.suites) return;
    
    for (const suite of testResults.suites) {
      if (suite.tests && suite.tests.length > 0) {
        console.log(`\n   📦 ${suite.name}`);
        
        for (const test of suite.tests) {
          const icon = this.getTestIcon(test.status);
          const color = this.getTestColor(test.status);
          const indent = '     ';
          
          console.log(`${indent}${this.colorize(icon + ' ' + test.name, color)}`);
          
          // Show failure details
          if (test.status === 'failed' && test.error && this.options.showFailureDetails) {
            console.log(`${indent}   ${this.colorize('Error: ' + test.error.message, 'red')}`);
          }
          
          // Show duration for slow tests
          if (test.duration > 1000) {
            console.log(`${indent}   ${this.colorize('⏱️ ' + this.formatDuration(test.duration), 'yellow')}`);
          }
        }
      }
    }
  }

  /**
   * ❌ generateFailureAnalysis() - Failure Deep Dive
   * 
   * Provides detailed analysis of all failures.
   */
  generateFailureAnalysis(results) {
    console.log('\n❌ FAILURE ANALYSIS');
    console.log('-'.repeat(40));
    
    let failureCount = 0;
    
    for (const fileResult of results.testFiles) {
      if (fileResult.success && fileResult.results && fileResult.results.suites) {
        for (const suite of fileResult.results.suites) {
          if (suite.tests) {
            for (const test of suite.tests) {
              if (test.status === 'failed') {
                failureCount++;
                this.generateFailureDetail(fileResult.filePath, suite.name, test, failureCount);
              }
            }
          }
        }
      } else if (!fileResult.success) {
        failureCount++;
        this.generateFileFailureDetail(fileResult, failureCount);
      }
    }
  }

  /**
   * 💥 generateFailureDetail() - Individual Failure Analysis
   * 
   * Provides detailed information about a specific test failure.
   */
  generateFailureDetail(filePath, suiteName, test, failureNum) {
    const fileName = relative(this.options.rootDir, filePath);
    
    console.log(`\n${this.colorize(`${failureNum}. ${test.name}`, 'red')}`);
    console.log(`   📁 File: ${fileName}`);
    console.log(`   📦 Suite: ${suiteName}`);
    
    if (test.error) {
      console.log(`   💥 Error: ${this.colorize(test.error.message, 'red')}`);
      
      if (test.error.stack && this.options.verbose) {
        console.log(`   📚 Stack trace:`);
        const stackLines = test.error.stack.split('\n').slice(0, 5); // First 5 lines
        stackLines.forEach(line => {
          console.log(`      ${this.colorize(line, 'dim')}`);
        });
      }
    }
  }

  /**
   * 📁 generateFileFailureDetail() - File-Level Failure Analysis
   * 
   * Provides details about files that failed to execute.
   */
  generateFileFailureDetail(fileResult, failureNum) {
    const fileName = relative(this.options.rootDir, fileResult.filePath);
    
    console.log(`\n${this.colorize(`${failureNum}. FILE EXECUTION FAILURE`, 'red')}`);
    console.log(`   📁 File: ${fileName}`);
    console.log(`   💥 Error: ${this.colorize(fileResult.error.message, 'red')}`);
    
    if (fileResult.error.stack && this.options.verbose) {
      console.log(`   📚 Stack trace:`);
      const stackLines = fileResult.error.stack.split('\n').slice(0, 3);
      stackLines.forEach(line => {
        console.log(`      ${this.colorize(line, 'dim')}`);
      });
    }
  }

  /**
   * ⏱️ generatePerformanceMetrics() - Performance Analysis
   * 
   * Analyzes execution performance and timing.
   */
  generatePerformanceMetrics(results) {
    console.log('\n⏱️ PERFORMANCE METRICS');
    console.log('-'.repeat(40));
    
    const avgDuration = results.testFiles.length > 0 
      ? results.duration / results.testFiles.length 
      : 0;
    
    console.log(`🏁 Total Duration: ${this.formatDuration(results.duration)}`);
    console.log(`📊 Average per File: ${this.formatDuration(avgDuration)}`);
    
    if (results.totalTests > 0) {
      const avgPerTest = results.duration / results.totalTests;
      console.log(`🧪 Average per Test: ${this.formatDuration(avgPerTest)}`);
      
      const testsPerSecond = (results.totalTests / results.duration * 1000).toFixed(1);
      console.log(`🚀 Tests per Second: ${testsPerSecond}`);
    }
    
    // 🐌 Identify slow files
    const slowFiles = results.testFiles
      .filter(f => f.success && f.stats.duration > 5000) // Over 5 seconds
      .sort((a, b) => b.stats.duration - a.stats.duration);
    
    if (slowFiles.length > 0) {
      console.log('\n🐌 Slowest Files:');
      slowFiles.slice(0, 3).forEach((file, index) => {
        const fileName = relative(this.options.rootDir, file.filePath);
        console.log(`   ${index + 1}. ${fileName} - ${this.formatDuration(file.stats.duration)}`);
      });
    }
  }

  /**
   * 🎯 generateFinalVerdict() - The Final Review
   * 
   * Provides the final verdict on the test execution.
   */
  generateFinalVerdict(results) {
    console.log('\n' + '='.repeat(80));
    
    if (results.success) {
      console.log(this.colorize('🎉 ALL TESTS PASSED! 🎉', 'green'));
      console.log(this.colorize('The show was a magnificent success!', 'green'));
    } else {
      console.log(this.colorize('💥 TESTS FAILED', 'red'));
      console.log(this.colorize(`${results.failedTests} test(s) need attention`, 'red'));
    }
    
    console.log('='.repeat(80));
  }

  /**
   * 💾 saveReportToFile() - Archive the Review
   * 
   * Saves the report to a file in the specified format.
   */
  async saveReportToFile(results) {
    try {
      let content;
      
      switch (this.options.format) {
        case 'json':
          content = JSON.stringify(results, null, 2);
          break;
        case 'junit':
          content = this.generateJUnitReport(results);
          break;
        case 'tap':
          content = this.generateTAPReport(results);
          break;
        default:
          content = this.generateTextReport(results);
      }
      
      await writeFile(this.options.outputFile, content, 'utf8');
      console.log(`\n💾 Report saved to: ${this.options.outputFile}`);
      
    } catch (error) {
      console.error(`❌ Failed to save report: ${error.message}`);
    }
  }

  /**
   * 🎨 colorize() - Add Color to Output
   * 
   * Adds color to console output if colors are enabled.
   */
  colorize(text, color) {
    if (!this.options.colors) return text;
    
    const colorCode = this.colors[color] || '';
    return `${colorCode}${text}${this.colors.reset}`;
  }

  /**
   * ⏱️ formatDuration() - Format Time Duration
   * 
   * Formats duration in milliseconds to human-readable format.
   */
  formatDuration(ms) {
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

  /**
   * 🎭 getTestIcon() - Get Icon for Test Status
   */
  getTestIcon(status) {
    const icons = {
      passed: '✅',
      failed: '❌',
      skipped: '⏭️',
      pending: '⏳',
      todo: '📝'
    };
    
    return icons[status] || '❓';
  }

  /**
   * 🎨 getTestColor() - Get Color for Test Status
   */
  getTestColor(status) {
    const colors = {
      passed: 'green',
      failed: 'red',
      skipped: 'yellow',
      pending: 'yellow',
      todo: 'cyan'
    };
    
    return colors[status] || 'white';
  }

  /**
   * 📄 generateTextReport() - Plain Text Report
   */
  generateTextReport(results) {
    return `Test Execution Report
${'='.repeat(50)}

Summary:
- Test Files: ${results.testFiles.length}
- Total Tests: ${results.totalTests}
- Passed: ${results.passedTests}
- Failed: ${results.failedTests}
- Skipped: ${results.skippedTests}
- Duration: ${this.formatDuration(results.duration)}
- Success: ${results.success}

Generated at: ${new Date().toISOString()}
`;
  }

  /**
   * 🏷️ generateJUnitReport() - JUnit XML Report
   */
  generateJUnitReport(results) {
    // Simplified JUnit XML format
    return `<?xml version="1.0" encoding="UTF-8"?>
<testsuites tests="${results.totalTests}" failures="${results.failedTests}" time="${results.duration / 1000}">
  <testsuite name="All Tests" tests="${results.totalTests}" failures="${results.failedTests}" time="${results.duration / 1000}">
    <!-- Individual test cases would go here -->
  </testsuite>
</testsuites>`;
  }

  /**
   * 📊 generateTAPReport() - Test Anything Protocol Report
   */
  generateTAPReport(results) {
    const lines = [`1..${results.totalTests}`];
    
    let testNumber = 1;
    for (const fileResult of results.testFiles) {
      if (fileResult.success) {
        lines.push(`ok ${testNumber} - ${relative(this.options.rootDir, fileResult.filePath)}`);
      } else {
        lines.push(`not ok ${testNumber} - ${relative(this.options.rootDir, fileResult.filePath)}`);
      }
      testNumber++;
    }
    
    return lines.join('\n');
  }
} 