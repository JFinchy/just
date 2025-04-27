#!/usr/bin/env node

import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import JestHasteMap from 'jest-haste-map';
import { cpus } from 'os';
import { run } from './index.mjs';

// Get the root path to our project (one level up from src)
const root = dirname(dirname(fileURLToPath(import.meta.url)));

// Configure jest-haste-map
const hasteMapOptions = {
  extensions: ['js', 'mjs'],
  maxWorkers: cpus().length,
  name: 'just-test-runner',
  platforms: [],
  rootDir: root,
  roots: [root],
};

async function findTestFiles() {
  // Create haste map instance
  const hasteMap = new JestHasteMap.default(hasteMapOptions);
  
  // Setup cache path (required for jest-haste-map v28+)
  await hasteMap.setupCachePath(hasteMapOptions);
  
  // Build the haste map
  const { hasteFS } = await hasteMap.build();
  
  // Get all test files
  return hasteFS.getAllFiles().filter(file => 
    file.endsWith('.test.js') || 
    file.endsWith('.test.mjs') ||
    file.endsWith('.spec.js') ||
    file.endsWith('.spec.mjs')
  );
}

async function main() {
  try {
    // Find all test files
    const testFiles = await findTestFiles();
    
    if (testFiles.length === 0) {
      console.log('No test files found');
      process.exit(0);
    }

    // Import and run each test file
    for (const file of testFiles) {
      console.log(`\nRunning tests in ${file}`);
      await import(file);
    }

    // Run all tests
    await run();
    
  } catch (error) {
    console.error('Error running tests:', error);
    process.exit(1);
  }
}

main(); 