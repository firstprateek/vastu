import { describe, expect, it } from 'vitest';
import { cell } from './llms';

describe('llms table cell escaping', () => {
  it('escapes pipes and newlines', () => {
    expect(cell('a|b\nc')).toBe('a\\|b c');
  });
  it('escapes backslashes first so they cannot swallow the pipe escape', () => {
    expect(cell('a\\|b')).toBe('a\\\\\\|b');
  });
  it('treats undefined as empty', () => {
    expect(cell(undefined)).toBe('');
  });
});
