/**
 * 📚 Example Module - For Testing Module Mocking
 * 
 * This module provides example classes and functions that can be mocked in tests.
 */

export class Calculator {
  constructor() {
    this.value = 0;
  }

  add(number) {
    this.value += number;
    return this.value;
  }

  subtract(number) {
    this.value -= number;
    return this.value;
  }

  multiply(number) {
    this.value *= number;
    return this.value;
  }

  divide(number) {
    if (number === 0) {
      throw new Error('Division by zero');
    }
    this.value /= number;
    return this.value;
  }

  getValue() {
    return this.value;
  }

  get currentValue() {
    return this.value;
  }

  reset() {
    this.value = 0;
    return this.value;
  }
}

export function simpleFunction(a, b) {
  return a + b;
}

export async function asyncFunction(delay = 100) {
  return new Promise(resolve => {
    setTimeout(() => resolve('async result'), delay);
  });
}

export const constantValue = 42;

export default {
  Calculator,
  simpleFunction,
  asyncFunction,
  constantValue
}; 