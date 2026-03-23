import { TestRunner } from './TestRunner.mjs';
import { discoverTestFiles } from './fileDiscovery.mjs';

// Create and export a singleton TestRunner instance
export const runner = new TestRunner();

/**
 * Discover and run all test files in the project.
 * Usage: await discoverAndRunAll()
 */
export async function discoverAndRunAll({ rootDir } = {}) {
  const testFiles = await discoverTestFiles({ rootDir });
  for (const file of testFiles) {
    // Dynamically import each test file to register its tests
    await import(file);
  }
  // Use the singleton runner instance to run all registered tests
  const results = await runner.run();
  
  // 🚪 Exit with proper code for CI/CD systems
  // 💡 Learning: Exit codes are how programs communicate success/failure
  if (results.summary.failed > 0) {
    process.exit(1);  // 🚨 Non-zero = something failed
  }
  // 🎉 If we get here, all tests passed! (exit code 0 = success)
} 