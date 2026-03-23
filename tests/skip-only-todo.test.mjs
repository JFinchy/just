import { describe, it, expect } from '../src/index.mjs';

// Demo of skip/only/todo functionality
describe('Skip/Only/Todo Demo', () => {
  it('should run normally', () => {
    expect(1 + 1).toBe(2);
  });

  it.skip('should be skipped', () => {
    expect(true).toBe(false); // This won't run, so it won't fail
  });

  it.todo('should implement user authentication');

  it.todo('should add data validation');

  it('should also run normally', () => {
    expect('hello').toMatch(/^h/);
  });
});

describe.skip('Entire Suite Skip Demo', () => {
  it('should not run at all', () => {
    expect(true).toBe(false); // This won't run
  });

  it('also should not run', () => {
    throw new Error('This should never execute');
  });
});

describe('Normal Suite', () => {
  it('should run in normal suite', () => {
    expect([1, 2, 3]).toContain(2);
  });
});

// Uncomment this to test 'only' functionality (will run ONLY this suite)
// describe.only('Only Suite Demo', () => {
//   it('should be the only suite to run', () => {
//     expect(42).toBe(42);
//   });
//
//   it.only('should be the only test to run in this suite', () => {
//     expect('only me').toBeTruthy();
//   });
//
//   it('should not run because of it.only above', () => {
//     expect(true).toBe(false);
//   });
// }); 