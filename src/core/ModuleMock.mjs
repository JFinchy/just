/**
 * Module mock registry for handling module mocks
 */
import { globalMockRegistry } from './Mock.mjs';

export class ModuleMock {
  constructor() {
    this.mocks = new Map();
    this.originalModules = new Map();
    this.moduleRegistry = new Map();
  }

  /**
   * Mock a module
   * @param {string} moduleName - Module name
   * @param {Object} mockExports - Mock exports
   */
  mock(moduleName, mockExports) {
    // Store original module if not already stored
    if (!this.originalModules.has(moduleName)) {
      try {
        // For ESM modules, we'll store the module name
        // The actual module will be loaded when needed
        this.originalModules.set(moduleName, moduleName);
      } catch (error) {
        // Module might not exist yet, that's okay
      }
    }

    // Store mock
    this.mocks.set(moduleName, mockExports);
    this.moduleRegistry.set(moduleName, mockExports);
  }

  /**
   * Get module (mock or real)
   * @param {string} moduleName - Module name
   */
  async getModule(moduleName) {
    if (this.mocks.has(moduleName)) {
      return this.mocks.get(moduleName);
    }
    
    // Return the real module
    try {
      return await import(moduleName);
    } catch (error) {
      throw new Error(`Cannot import module: ${moduleName}`);
    }
  }

  /**
   * Reset all mocks (clears module mocks and all global mocks)
   */
  resetAllMocks() {
    // Clear module mocks
    this.mocks.clear();
    this.moduleRegistry.clear();
    
    // Also reset all function mocks and spies
    globalMockRegistry.resetAllMocks();
  }

  /**
   * Reset module cache
   */
  resetModules() {
    // For ESM modules, we can't clear the cache directly
    // This is a no-op in ESM
    this.moduleRegistry.clear();
  }

  /**
   * Clear all mocks (clears call history but keeps implementations)
   */
  clearAllMocks() {
    // Clear module mocks
    this.mocks.clear();
    this.originalModules.clear();
    this.moduleRegistry.clear();
    
    // Also clear all function mock histories
    globalMockRegistry.clearAllMocks();
  }

  /**
   * Restore all mocks (restores original implementations)
   */
  restoreAllMocks() {
    // For ESM modules, we'll just clear the mocks
    // as we can't easily restore the original modules
    this.mocks.clear();
    this.moduleRegistry.clear();
    
    // Also restore all function mocks and spies
    globalMockRegistry.restoreAllMocks();
  }

  /**
   * Get mock for module
   * @param {string} moduleName - Module name
   */
  getMock(moduleName) {
    return this.mocks.get(moduleName);
  }

  /**
   * Check if module is mocked
   * @param {string} moduleName - Module name
   */
  isMocked(moduleName) {
    return this.mocks.has(moduleName);
  }

  /**
   * Create a mocked import function
   */
  createMockedImport() {
    return async (moduleName) => {
      if (this.mocks.has(moduleName)) {
        return this.mocks.get(moduleName);
      }
      return await import(moduleName);
    };
  }
} 