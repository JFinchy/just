import { describe, it, expect } from '../src/index.mjs';

describe('Concurrent Demo 3 - Async Tests', () => {
  // Helper function for async delays
  const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  it('should handle async operations', async () => {
    await delay(50);
    const result = await Promise.resolve(42);
    expect(result).toBe(42);
  });

  it('should handle promise chains', async () => {
    const result = await Promise.resolve(10)
      .then(x => x * 2)
      .then(x => x + 5);
    expect(result).toBe(25);
  });

  it('should handle parallel promises', async () => {
    const promises = [
      Promise.resolve(1),
      Promise.resolve(2),
      Promise.resolve(3)
    ];
    const results = await Promise.all(promises);
    expect(results).toEqual([1, 2, 3]);
  });

  it('should handle mock functions with async', async () => {
    const mockFn = jest.fn().mockResolvedValue('async result');
    const result = await mockFn();
    expect(result).toBe('async result');
    expect(mockFn).toHaveBeenCalledTimes(1);
  });

  it('should handle custom matchers', () => {
    // Use a custom matcher from our earlier implementation
    expect.extend({
      toBeValidNumber(received) {
        const pass = typeof received === 'number' && !isNaN(received);
        return {
          pass,
          message: () => pass
            ? `Expected ${received} not to be a valid number`
            : `Expected ${received} to be a valid number`
        };
      }
    });

    expect(42).toBeValidNumber();
    expect(Math.PI).toBeValidNumber();
    expect('not a number').not.toBeValidNumber();
  });
}); 