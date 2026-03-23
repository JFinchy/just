/**
 * 🔍 TestDiscovery - The Theater Scout
 * 
 * 🧠 Mental Model: Think of this as a talent scout who:
 * - 🌟 Searches far and wide for performers (test files)
 * - 📋 Catalogs all available acts (organizes test files)
 * - 🎯 Filters based on criteria (patterns, paths)
 * - 📍 Maps out venues (file paths and locations)
 * 
 * 🎯 Core Philosophy: "Find every performance, catalog everything"
 * Smart discovery ensures no test is left behind!
 */

import { glob } from 'glob';
import { resolve, relative, join } from 'path';
import { stat, access } from 'fs/promises';

/**
 * 🔍 TestDiscovery - The Master Scout
 * 
 * 🧠 Mental Model: Like a casting director's assistant who maintains
 * a comprehensive database of all available talent (test files).
 * 
 * 💡 Learning: This uses "Glob Pattern Matching" for flexible file discovery!
 */
export class TestDiscovery {
  constructor(options = {}) {
    // ⚙️ Configuration
    this.options = {
      pattern: options.pattern || '**/*.test.{js,mjs}',
      rootDir: options.rootDir || process.cwd(),
      exclude: options.exclude || ['node_modules/**', 'dist/**', 'build/**'],
      maxDepth: options.maxDepth || 10,
      followSymlinks: options.followSymlinks || false,
      ...options
    };
    
    // 📊 Discovery statistics
    this.stats = {
      filesScanned: 0,
      filesFound: 0,
      directoriesScanned: 0,
      patterns: [],
      excludePatterns: []
    };
  }

  /**
   * 🎯 discover() - The Grand Search
   * 
   * Discovers test files based on patterns and paths.
   * Like organizing a talent search across multiple cities.
   */
  async discover(testPaths = []) {
    console.log('🔍 Starting test discovery...');
    
    // 🎯 Reset statistics
    this.resetStats();
    
    let allTestFiles = [];
    
    if (testPaths.length > 0) {
      // 🎯 Specific paths provided
      allTestFiles = await this.discoverFromPaths(testPaths);
    } else {
      // 🌐 Use default patterns
      allTestFiles = await this.discoverFromPatterns();
    }
    
    // 🧹 Clean and deduplicate
    const uniqueFiles = this.deduplicateFiles(allTestFiles);
    
    // 📊 Final statistics
    this.stats.filesFound = uniqueFiles.length;
    this.logDiscoveryStats();
    
    return uniqueFiles;
  }

  /**
   * 📍 discoverFromPaths() - Targeted Search
   * 
   * Discovers tests from specific file paths or directories.
   * Like visiting specific theaters to scout for talent.
   */
  async discoverFromPaths(testPaths) {
    const discoveredFiles = [];
    
    for (const testPath of testPaths) {
      const resolvedPath = resolve(this.options.rootDir, testPath);
      
      try {
        const stats = await stat(resolvedPath);
        
        if (stats.isFile()) {
          // 📄 Single file
          if (this.isTestFile(resolvedPath)) {
            discoveredFiles.push(resolvedPath);
            console.log(`📄 Found test file: ${relative(this.options.rootDir, resolvedPath)}`);
          }
        } else if (stats.isDirectory()) {
          // 📁 Directory - search within it
          const filesInDir = await this.discoverFromDirectory(resolvedPath);
          discoveredFiles.push(...filesInDir);
        }
        
      } catch (error) {
        console.warn(`⚠️  Cannot access path ${testPath}: ${error.message}`);
      }
    }
    
    return discoveredFiles;
  }

  /**
   * 🌐 discoverFromPatterns() - Pattern-Based Search
   * 
   * Discovers tests using glob patterns.
   * Like casting a wide net to find all available talent.
   */
  async discoverFromPatterns() {
    const patterns = Array.isArray(this.options.pattern) 
      ? this.options.pattern 
      : [this.options.pattern];
    
    this.stats.patterns = patterns;
    this.stats.excludePatterns = this.options.exclude;
    
    console.log(`🎯 Searching for patterns: ${patterns.join(', ')}`);
    if (this.options.exclude.length > 0) {
      console.log(`🚫 Excluding patterns: ${this.options.exclude.join(', ')}`);
    }
    
    const allFiles = [];
    
    for (const pattern of patterns) {
      try {
        const files = await glob(pattern, {
          cwd: this.options.rootDir,
          absolute: true,
          ignore: this.options.exclude,
          maxDepth: this.options.maxDepth,
          followSymbolicLinks: this.options.followSymlinks,
          nodir: true  // Only files, not directories
        });
        
        console.log(`📋 Pattern "${pattern}" found ${files.length} files`);
        allFiles.push(...files);
        
      } catch (error) {
        console.error(`❌ Error with pattern "${pattern}": ${error.message}`);
      }
    }
    
    return allFiles;
  }

  /**
   * 📁 discoverFromDirectory() - Directory Deep Dive
   * 
   * Recursively discovers tests within a directory.
   */
  async discoverFromDirectory(dirPath) {
    try {
      const pattern = join(dirPath, this.options.pattern);
      
      const files = await glob(this.options.pattern, {
        cwd: dirPath,
        absolute: true,
        ignore: this.options.exclude,
        maxDepth: this.options.maxDepth,
        followSymbolicLinks: this.options.followSymlinks,
        nodir: true
      });
      
      this.stats.directoriesScanned++;
      console.log(`📁 Directory "${relative(this.options.rootDir, dirPath)}" - ${files.length} files`);
      
      return files;
      
    } catch (error) {
      console.warn(`⚠️  Cannot scan directory ${dirPath}: ${error.message}`);
      return [];
    }
  }

  /**
   * 🔍 isTestFile() - Talent Assessment
   * 
   * Determines if a file is a test file based on naming conventions.
   */
  isTestFile(filePath) {
    const patterns = [
      /\.test\.(js|mjs|ts)$/,
      /\.spec\.(js|mjs|ts)$/,
      /__tests__\/.*\.(js|mjs|ts)$/,
      /test.*\.(js|mjs|ts)$/
    ];
    
    return patterns.some(pattern => pattern.test(filePath));
  }

  /**
   * 🧹 deduplicateFiles() - Remove Duplicates
   * 
   * Removes duplicate file paths from the discovery results.
   */
  deduplicateFiles(files) {
    const uniqueFiles = [...new Set(files)];
    
    if (files.length !== uniqueFiles.length) {
      console.log(`🧹 Removed ${files.length - uniqueFiles.length} duplicate entries`);
    }
    
    return uniqueFiles.sort(); // Sort for consistent ordering
  }

  /**
   * 📊 logDiscoveryStats() - Performance Review
   * 
   * Logs statistics about the discovery process.
   */
  logDiscoveryStats() {
    console.log('\n📊 Discovery Statistics:');
    console.log(`  Files found: ${this.stats.filesFound}`);
    console.log(`  Directories scanned: ${this.stats.directoriesScanned}`);
    console.log(`  Patterns used: ${this.stats.patterns.length}`);
    
    if (this.stats.excludePatterns.length > 0) {
      console.log(`  Exclude patterns: ${this.stats.excludePatterns.length}`);
    }
  }

  /**
   * 📈 resetStats() - Clear the Scoreboard
   * 
   * Resets discovery statistics for a new search.
   */
  resetStats() {
    this.stats = {
      filesScanned: 0,
      filesFound: 0,
      directoriesScanned: 0,
      patterns: [],
      excludePatterns: []
    };
  }

  /**
   * ⚙️ updateOptions() - Adjust the Search Criteria
   * 
   * Updates discovery options for future searches.
   */
  updateOptions(newOptions) {
    this.options = {
      ...this.options,
      ...newOptions
    };
  }

  /**
   * 📋 getDiscoveredPaths() - Get the Talent Directory
   * 
   * Returns a summary of all discovered paths and patterns.
   */
  getDiscoveredPaths() {
    return {
      patterns: this.stats.patterns,
      excludePatterns: this.stats.excludePatterns,
      filesFound: this.stats.filesFound,
      directoriesScanned: this.stats.directoriesScanned,
      rootDir: this.options.rootDir
    };
  }

  /**
   * 🎯 validatePath() - Check if Path is Valid
   * 
   * Validates that a path exists and is accessible.
   */
  async validatePath(testPath) {
    const resolvedPath = resolve(this.options.rootDir, testPath);
    
    try {
      await access(resolvedPath);
      const stats = await stat(resolvedPath);
      
      return {
        exists: true,
        isFile: stats.isFile(),
        isDirectory: stats.isDirectory(),
        path: resolvedPath,
        relativePath: relative(this.options.rootDir, resolvedPath)
      };
      
    } catch (error) {
      return {
        exists: false,
        error: error.message,
        path: resolvedPath,
        relativePath: relative(this.options.rootDir, resolvedPath)
      };
    }
  }
} 