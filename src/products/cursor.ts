export class InvalidCursorError extends Error {
  constructor(message = 'Invalid cursor') {
    super(message);
    this.name = 'InvalidCursorError';
  }
}

export type PriceCursor = { mode: 'price'; priceCents: number; id: string };
export type CreatedCursor = { mode: 'created'; createdAt: string; id: string };
export type DecodedCursor = PriceCursor | CreatedCursor;

export function parseCursor(cursor: string): DecodedCursor {
  try {
    const decoded = Buffer.from(cursor, 'base64url').toString();
    const c = JSON.parse(decoded) as Partial<DecodedCursor>;

    if (c.mode === 'price') {
      if (typeof c.priceCents !== 'number' || typeof c.id !== 'string') {
        throw new InvalidCursorError();
      }
      return { mode: 'price', priceCents: c.priceCents, id: c.id };
    }

    if (c.mode === 'created') {
      if (typeof c.createdAt !== 'string' || typeof c.id !== 'string') {
        throw new InvalidCursorError();
      }
      return { mode: 'created', createdAt: c.createdAt, id: c.id };
    }

    throw new InvalidCursorError();
  } catch (err) {
    if (err instanceof InvalidCursorError) throw err;
    throw new InvalidCursorError();
  }
}

export function encodeCursor(payload: DecodedCursor): string {
  return Buffer.from(JSON.stringify(payload)).toString('base64url');
}
