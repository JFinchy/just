import JestHasteMap from 'jest-haste-map';
import { cpus } from 'os';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

// Utility to discover test files (*.test.js, *.test.mjs) in the project
export async function discoverTestFiles({ rootDir } = {}) {
  const root = rootDir || dirname(fileURLToPath(import.meta.url));
  const hasteMapOptions = {
    extensions: ['js', 'mjs'],
    maxWorkers: cpus().length,
    name: 'just-a-test-framework',
    platforms: [],
    rootDir: root,
    roots: [root],
  };
  // Need to use `.default` as of Jest 27.
  const hasteMap = new JestHasteMap.default(hasteMapOptions);
  // This line is only necessary in `jest-haste-map` version 28 or later.
  if (typeof hasteMap.setupCachePath === 'function') {
    await hasteMap.setupCachePath(hasteMapOptions);
  }
  const { hasteFS } = await hasteMap.build();
  const allFiles = hasteFS.getAllFiles();
  // Debug: print all discovered files and filtered test files
  console.log('All files:', allFiles);
  const testFiles = allFiles.filter(f => /\.test\.(js|mjs)$/.test(f));
  console.log('Test files:', testFiles);
  // Filter for test files
  return testFiles;
} 