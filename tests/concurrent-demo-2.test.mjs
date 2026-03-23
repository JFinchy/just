import { describe, it, expect } from '../src/index.mjs';

describe('Concurrent Demo 2 - Slow Tests', () => {
  // Helper function to simulate slow operations
  const slowOperation = (ms = 100) => {
    const start = Date.now();
    while (Date.now() - start < ms) {
      // Busy wait to simulate CPU-intensive work
    }
  };

  it('should handle CPU-intensive task 1', () => {
    slowOperation(150);
    expect(Math.pow(2, 10)).toBe(1024);
  });

  it('should handle CPU-intensive task 2', () => {
    slowOperation(120);
    const result = Array.from({ length: 1000 }, (_, i) => i * 2)
      .reduce((sum, num) => sum + num, 0);
    expect(result).toBe(999000);
  });

  it('should handle complex calculations', () => {
    slowOperation(100);
    const fibonacci = (n) => {
      if (n <= 1) return n;
      return fibonacci(n - 1) + fibonacci(n - 2);
    };
    expect(fibonacci(10)).toBe(55);
  });

  it('should process large datasets', () => {
    slowOperation(80);
    const data = Array.from({ length: 10000 }, (_, i) => ({ id: i, value: Math.random() }));
    const filtered = data.filter(item => item.value > 0.5);
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.length).toBeLessThan(10000);
  });
}); 