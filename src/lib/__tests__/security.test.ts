import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeSafeHref } from '../security.ts';

describe('sanitizeSafeHref', () => {
  it('allows https and http URLs', () => {
    assert.equal(sanitizeSafeHref('https://merpacademy.com/course'), 'https://merpacademy.com/course');
    assert.equal(sanitizeSafeHref('http://localhost:5175/sandbox'), 'http://localhost:5175/sandbox');
  });

  it('allows relative paths', () => {
    assert.equal(sanitizeSafeHref('/courses/123'), '/courses/123');
  });

  it('blocks javascript:, data:, and vbscript: URLs', () => {
    assert.equal(sanitizeSafeHref('javascript:alert(1)'), '#');
    assert.equal(sanitizeSafeHref('data:text/html,<script>alert(1)</script>'), '#');
    assert.equal(sanitizeSafeHref('vbscript:msgbox(1)'), '#');
  });
});
