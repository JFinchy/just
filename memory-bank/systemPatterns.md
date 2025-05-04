# System Patterns

## Architecture Overview
The test runner will follow a modular architecture with clear separation of concerns:

```mermaid
graph TD
    A[Test Runner] --> B[File Discovery]
    A --> C[Test Execution]
    A --> D[Assertion System]
    A --> E[Mocking System]
    A --> F[Spy System]
    A --> G[Test Organization]
    
    B --> B1[Jest Haste Map]
    C --> C1[VM Context]
    C --> C2[Test Isolation]
    D --> D1[Expect]
    D --> D2[Matchers]
    E --> E1[Function Mocks]
    E --> E2[Module Mocks]
    E --> E3[Mock Reset]
    F --> F1[Call Tracking]
    F --> F2[Assertions]
    G --> G1[Describe Blocks]
    G --> G2[Test Blocks]
    G --> G3[Lifecycle Hooks]
    G --> G4[Test Control]
```

## Key Design Patterns

### 1. Test Runner Core
- Singleton pattern for global test state
- Factory pattern for test creation
- Observer pattern for test events
- Composite pattern for test suites
- Command pattern for test execution

### 2. Test Organization
- Builder pattern for describe blocks
- Chain of responsibility for hooks
- Observer pattern for test events
- Strategy pattern for test execution modes
- State pattern for test status

### 3. Assertion System
- Builder pattern for expect chains
- Strategy pattern for different matchers
- Composite pattern for assertion groups

### 4. Mocking System
- Proxy pattern for function mocks
- Decorator pattern for spy functionality
- Factory pattern for mock creation
- Memento pattern for mock state
- Command pattern for mock operations
- Registry pattern for mock tracking

### 5. Test Execution
- Command pattern for test execution
- Strategy pattern for different environments
- Observer pattern for test results
- Queue pattern for concurrent execution

## Component Relationships
- Test Runner orchestrates all components
- Each system (assertions, mocks, spies) is independent
- Common interfaces for extensibility
- Clear boundaries between systems
- Test organization system manages test structure
- Lifecycle hooks integrate with test execution
- Mock system maintains state and reset capabilities

## Implementation Patterns
- ESM modules for clean separation
- Async/await for test execution
- Error handling patterns
- Test isolation patterns
- Event-driven test lifecycle
- Concurrent execution patterns
- Mock state management
- Module cache management 