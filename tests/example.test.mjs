import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from '../src/index.mjs';

describe('Example Test Suite', () => {
  let counter = 0;

  beforeAll(() => {
    console.log('Before all tests');
  });

  afterAll(() => {
    console.log('After all tests');
  });

  beforeEach(() => {
    counter = 0;
    console.log('Before each test');
  });

  afterEach(() => {
    console.log('After each test');
  });

  it('should pass basic assertions', () => {
    expect(1 + 1).toBe(2);
    expect([1, 2, 3]).toContain(2);
    expect('hello').toMatch(/^h/);
  });

  it('should handle counter increments', () => {
    counter++;
    expect(counter).toBe(1);
    counter++;
    expect(counter).toBe(2);
  });

  it('should fail when assertion is wrong', () => {
    expect(1 + 1).toBe(3); // This will fail
  });
}); 