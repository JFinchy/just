import { describe, it, expect } from '../src/index.mjs';

describe('Concurrent Demo 1 - Quick Tests', () => {
  it('should handle basic math operations', () => {
    expect(2 + 2).toBe(4);
    expect(5 * 3).toBe(15);
    expect(10 / 2).toBe(5);
  });

  it('should handle string operations', () => {
    expect('hello' + ' world').toBe('hello world');
    expect('HELLO'.toLowerCase()).toBe('hello');
    expect('test'.length).toBe(4);
  });

  it('should handle array operations', () => {
    const arr = [1, 2, 3];
    expect(arr.length).toBe(3);
    expect(arr.includes(2)).toBe(true);
    expect(arr.concat([4, 5])).toEqual([1, 2, 3, 4, 5]);
  });

  it('should handle object operations', () => {
    const obj = { name: 'test', value: 42 };
    expect(obj.name).toBe('test');
    expect(obj.value).toBe(42);
    expect(Object.keys(obj)).toEqual(['name', 'value']);
  });
}); 