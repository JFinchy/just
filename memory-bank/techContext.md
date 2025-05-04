# Technical Context

## Technology Stack
- Node.js (ESM modules)
- JavaScript/TypeScript
- Jest Haste Map (for file discovery)
- Node's built-in modules (fs, path, vm)

## Development Setup
- Node.js environment
- ESM module system
- No external test framework dependencies (except for learning purposes)

## Technical Constraints
- Must work with ESM modules
- Should be lightweight and educational
- No complex build process
- Focus on core functionality over features

## Dependencies
- jest-haste-map (for file discovery)
- Node.js built-in modules

## Architecture Overview
The test runner will be built in phases:

1. Core Runner
   - Test file discovery
   - Test execution environment
   - Basic test running mechanism

2. Assertion System
   - Expect implementation
   - Common matchers
   - Error reporting

3. Mocking System
   - Function mocking
   - Module mocking
   - Mock verification

4. Spy System
   - Function spying
   - Call tracking
   - Assertion helpers

5. Optional: DOM Testing
   - Basic jsdom integration
   - React testing utilities
   - DOM assertions 