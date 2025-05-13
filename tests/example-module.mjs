/**
 * Example module for testing mocks
 */
export const add = (a, b) => a + b;

export const subtract = (a, b) => a - b;

export const multiply = (a, b) => a * b;

export const divide = (a, b) => a / b;

export class Calculator {
  constructor() {
    this.value = 0;
  }

  add(x) {
    this.value += x;
    return this.value;
  }

  subtract(x) {
    this.value -= x;
    return this.value;
  }

  getValue() {
    return this.value;
  }
}

export const config = {
  debug: false,
  version: '1.0.0',
  settings: {
    timeout: 1000,
    retries: 3
  }
}; 