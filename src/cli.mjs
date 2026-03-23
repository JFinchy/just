#!/usr/bin/env node

import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { discoverAndRunAll } from './core/runnerSingleton.mjs';

// Get the root path to our project (one level up from src)
const root = dirname(dirname(fileURLToPath(import.meta.url)));

async function main() {
  try {
    await discoverAndRunAll({ rootDir: root });
  } catch (error) {
    console.error('Error running tests:', error);
    process.exit(1);
  }
}

main(); 