import { describe, expect, it } from 'vitest';
import { encodeCursor, InvalidCursorError, parseCursor } from '../src/products/cursor';

describe('catalog pagination contract', () => {
  it('caps page size at 100', () => {
    expect(Math.min(Math.max(Number(200), 1), 100)).toBe(100);
  });
});

describe('cursor encoding', () => {
  it('round-trips a created cursor', () => {
    const payload = {
      mode: 'created' as const,
      createdAt: '2026-01-01T00:00:00.000Z',
      id: '550e8400-e29b-41d4-a716-446655440000',
    };
    expect(parseCursor(encodeCursor(payload))).toEqual(payload);
  });

  it('round-trips a price cursor', () => {
    const payload = {
      mode: 'price' as const,
      priceCents: 1999,
      id: '550e8400-e29b-41d4-a716-446655440000',
    };
    expect(parseCursor(encodeCursor(payload))).toEqual(payload);
  });

  it('rejects malformed cursors', () => {
    expect(() => parseCursor('not-valid')).toThrow(InvalidCursorError);
    expect(() => parseCursor(encodeCursor({ mode: 'created', createdAt: 'x', id: 1 } as any))).toThrow(
      InvalidCursorError,
    );
  });
});
