# 🎨 Custom Matchers Guide

Custom matchers allow you to create domain-specific assertions that make your tests more readable and maintainable. Instead of writing complex logic inside your tests, you can create reusable matchers that express your intent clearly.

## 📋 Table of Contents

- [Basic Usage](#basic-usage)
- [Matcher Function Structure](#matcher-function-structure)
- [Negation Support](#negation-support)
- [Multiple Arguments](#multiple-arguments)
- [Context and Utilities](#context-and-utilities)
- [Real-World Examples](#real-world-examples)
- [Best Practices](#best-practices)
- [Error Handling](#error-handling)

## 🚀 Basic Usage

Use `expect.extend()` to register custom matchers:

```javascript
import { expect } from 'just-test-framework';

expect.extend({
  toBeEven(received) {
    const pass = received % 2 === 0;
    return {
      pass,
      message: () => pass 
        ? `Expected ${received} not to be even`
        : `Expected ${received} to be even`
    };
  }
});

// Now you can use it in tests
expect(4).toBeEven();        // ✅ Passes
expect(3).not.toBeEven();    // ✅ Passes  
expect(3).toBeEven();        // ❌ Fails: "Expected 3 to be even"
```

## 🏗️ Matcher Function Structure

Every custom matcher must return an object with two properties:

```javascript
{
  pass: boolean,           // Whether the assertion passed
  message: () => string    // Error message (function or string)
}
```

### Basic Template

```javascript
expect.extend({
  matcherName(received, ...args) {
    const pass = /* your assertion logic */;
    
    return {
      pass,
      message: () => pass
        ? `Expected ${received} not to [condition]`  // Negation message
        : `Expected ${received} to [condition]`      // Failure message
    };
  }
});
```

## 🔄 Negation Support

Custom matchers automatically work with `.not`:

```javascript
expect.extend({
  toBePositive(received) {
    const pass = received > 0;
    return {
      pass,
      message: () => pass
        ? `Expected ${received} not to be positive`
        : `Expected ${received} to be positive`
    };
  }
});

expect(5).toBePositive();      // ✅ Passes
expect(-3).not.toBePositive(); // ✅ Passes
expect(-3).toBePositive();     // ❌ Fails
expect(5).not.toBePositive();  // ❌ Fails
```

## 🔢 Multiple Arguments

Matchers can accept multiple arguments:

```javascript
expect.extend({
  toBeBetween(received, min, max) {
    const pass = received >= min && received <= max;
    return {
      pass,
      message: () => pass
        ? `Expected ${received} not to be between ${min} and ${max}`
        : `Expected ${received} to be between ${min} and ${max}`
    };
  },

  toHaveRequiredProperties(received, ...requiredProps) {
    if (typeof received !== 'object' || received === null) {
      return {
        pass: false,
        message: () => `Expected ${received} to be an object`
      };
    }
    
    const missingProps = requiredProps.filter(prop => !(prop in received));
    const pass = missingProps.length === 0;
    
    return {
      pass,
      message: () => pass
        ? `Expected object not to have properties: ${requiredProps.join(', ')}`
        : `Expected object to have missing properties: ${missingProps.join(', ')}`
    };
  }
});

// Usage
expect(5).toBeBetween(1, 10);
expect(user).toHaveRequiredProperties('name', 'email', 'age');
```

## 🛠️ Context and Utilities

Matcher functions receive a context object as `this` with helpful utilities:

```javascript
expect.extend({
  toBeSpecialNumber(received) {
    const pass = typeof received === 'number' && received > 100;
    
    // Access context
    const isNegated = this.isNot;
    
    // Use utility functions
    const hint = this.utils.matcherHint('toBeSpecialNumber');
    const receivedStr = this.utils.printReceived(received);
    const expectedStr = this.utils.printExpected('> 100');
    
    return {
      pass,
      message: () => {
        return `${hint}\n\n` +
          `Expected ${receivedStr} ${pass ? 'not ' : ''}to be > 100`;
      }
    };
  }
});
```

### Available Context Properties

- `this.isNot` - Boolean indicating if this is a negated assertion
- `this.equals(a, b)` - Deep equality comparison function
- `this.utils.printReceived(value)` - Format received value for display
- `this.utils.printExpected(value)` - Format expected value for display  
- `this.utils.matcherHint(name, received?, expected?)` - Generate matcher hint

## 🌟 Real-World Examples

### Web Development Matchers

```javascript
expect.extend({
  // HTTP Status Codes
  toBeSuccessStatus(received) {
    const pass = received >= 200 && received < 300;
    return {
      pass,
      message: () => pass
        ? `Expected status ${received} not to be successful (200-299)`
        : `Expected status ${received} to be successful (200-299)`
    };
  },

  // Email Validation
  toBeValidEmail(received) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const pass = typeof received === 'string' && emailRegex.test(received);
    return {
      pass,
      message: () => pass
        ? `Expected "${received}" not to be a valid email`
        : `Expected "${received}" to be a valid email`
    };
  },

  // URL Validation
  toBeValidUrl(received) {
    try {
      new URL(received);
      return {
        pass: true,
        message: () => `Expected "${received}" not to be a valid URL`
      };
    } catch {
      return {
        pass: false,
        message: () => `Expected "${received}" to be a valid URL`
      };
    }
  },

  // Hex Color Validation
  toBeValidHexColor(received) {
    const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    const pass = typeof received === 'string' && hexRegex.test(received);
    return {
      pass,
      message: () => pass
        ? `Expected "${received}" not to be a valid hex color`
        : `Expected "${received}" to be a valid hex color`
    };
  }
});

// Usage
expect(200).toBeSuccessStatus();
expect('test@example.com').toBeValidEmail();
expect('https://example.com').toBeValidUrl();
expect('#FF0000').toBeValidHexColor();
```

### Data Structure Matchers

```javascript
expect.extend({
  // Array uniqueness
  toHaveUniqueItems(received) {
    if (!Array.isArray(received)) {
      return {
        pass: false,
        message: () => `Expected ${received} to be an array`
      };
    }
    
    const unique = new Set(received);
    const pass = unique.size === received.length;
    return {
      pass,
      message: () => pass
        ? 'Expected array to have duplicate items'
        : 'Expected array to have unique items, but found duplicates'
    };
  },

  // Date matchers
  toBeToday(received) {
    const today = new Date().toDateString();
    const receivedDate = new Date(received).toDateString();
    const pass = today === receivedDate;
    return {
      pass,
      message: () => pass
        ? `Expected ${received} not to be today`
        : `Expected ${received} to be today, but it was ${receivedDate}`
    };
  },

  // File extension matcher
  toHaveExtension(received, expectedExt) {
    const actualExt = received.split('.').pop()?.toLowerCase();
    const expectedExtLower = expectedExt.toLowerCase().replace('.', '');
    const pass = actualExt === expectedExtLower;
    
    return {
      pass,
      message: () => pass
        ? `Expected "${received}" not to have .${expectedExt} extension`
        : `Expected "${received}" to have .${expectedExt} extension, but got .${actualExt}`
    };
  }
});

// Usage
expect([1, 2, 3]).toHaveUniqueItems();
expect(new Date()).toBeToday();
expect('document.pdf').toHaveExtension('pdf');
```

## 📚 Best Practices

### 1. **Descriptive Names**
Use clear, descriptive names that read like natural language:

```javascript
// ✅ Good
expect(user).toHaveRequiredProperties('name', 'email');
expect(statusCode).toBeSuccessStatus();

// ❌ Avoid
expect(user).toCheckProps('name', 'email');
expect(statusCode).toBeOk();
```

### 2. **Comprehensive Messages**
Provide helpful error messages for both success and failure cases:

```javascript
expect.extend({
  toBeValidPassword(received) {
    const hasLength = received.length >= 8;
    const hasNumber = /\d/.test(received);
    const hasSpecial = /[!@#$%^&*]/.test(received);
    const pass = hasLength && hasNumber && hasSpecial;
    
    return {
      pass,
      message: () => {
        if (pass) {
          return `Expected "${received}" not to be a valid password`;
        }
        
        const missing = [];
        if (!hasLength) missing.push('at least 8 characters');
        if (!hasNumber) missing.push('a number');
        if (!hasSpecial) missing.push('a special character');
        
        return `Expected password to have: ${missing.join(', ')}`;
      }
    };
  }
});
```

### 3. **Type Safety**
Always validate input types:

```javascript
expect.extend({
  toBeValidArray(received) {
    if (!Array.isArray(received)) {
      return {
        pass: false,
        message: () => `Expected ${received} to be an array`
      };
    }
    
    // Your array validation logic...
  }
});
```

### 4. **Reusable Logic**
Extract common validation logic:

```javascript
const validators = {
  isValidEmail: (str) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str),
  isValidUrl: (str) => {
    try { new URL(str); return true; } catch { return false; }
  }
};

expect.extend({
  toBeValidEmail(received) {
    const pass = validators.isValidEmail(received);
    // ... rest of matcher
  },
  
  toBeValidUrl(received) {
    const pass = validators.isValidUrl(received);
    // ... rest of matcher
  }
});
```

## 🚨 Error Handling

### Registration Errors

```javascript
// ❌ This will throw an error
expect.extend({
  badMatcher: 'not a function'  // Must be a function
});

// ❌ This will throw an error
expect.extend({
  anotherBadMatcher(received) {
    return 'invalid';  // Must return object with pass and message
  }
});
```

### Runtime Validation

```javascript
expect.extend({
  toBeValidMatcher(received) {
    // ❌ Missing pass property
    return {
      message: () => 'message only'
    };
    
    // ❌ Invalid pass type
    return {
      pass: 'not boolean',
      message: () => 'invalid pass'
    };
    
    // ❌ Invalid message type
    return {
      pass: true,
      message: 123  // Must be function or string
    };
  }
});
```

## 🧹 Cleanup

For testing your custom matchers, you can clear the registry:

```javascript
import { expect, describe, it, afterEach } from 'just-test-framework';

describe('My Custom Matchers', () => {
  afterEach(() => {
    expect.extend.clear(); // Clear all custom matchers
  });
  
  it('should work with custom matcher', () => {
    expect.extend({
      toBeCustom(received) {
        // ... matcher implementation
      }
    });
    
    expect(value).toBeCustom();
  });
});
```

## 🎯 Summary

Custom matchers make your tests:
- **More readable** - Domain-specific language
- **More maintainable** - Reusable assertion logic
- **More expressive** - Clear intent and better error messages
- **More powerful** - Complex validations made simple

Start with simple matchers and gradually build a library of domain-specific assertions that make your tests shine! ✨ 