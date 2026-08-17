import { pool } from '../db/pool';
import { encodeCursor, parseCursor } from './cursor';
import { CreateProduct, ListFilters, Product, UpdateProduct } from './types';

const map = (r: any): Product => ({ id: r.id, name: r.name, description: r.description, category: r.category, priceCents: r.price_cents, currency: r.currency, stockQuantity: r.stock_quantity, createdAt: r.created_at.toISOString(), updatedAt: r.updated_at.toISOString() });

export async function createProduct(input: CreateProduct): Promise<Product> {
  const r = await pool.query(`INSERT INTO products(id,name,description,category,price_cents,currency,stock_quantity) VALUES(gen_random_uuid(),$1,$2,$3,$4,$5,$6) RETURNING *`, [input.name, input.description ?? '', input.category, input.priceCents, input.currency ?? 'USD', input.stockQuantity ?? 0]);
  return map(r.rows[0]);
}
export async function getProduct(id: string): Promise<Product | null> {
  const r = await pool.query('SELECT * FROM products WHERE id=$1', [id]); return r.rows[0] ? map(r.rows[0]) : null;
}
export async function updateProduct(id: string, input: UpdateProduct): Promise<Product | null> {
  const fields = Object.entries(input).filter(([, v]) => v !== undefined); if (!fields.length) return getProduct(id);
  const columnMap: any = { name: 'name', description: 'description', category: 'category', priceCents: 'price_cents', currency: 'currency', stockQuantity: 'stock_quantity' };
  const sets = fields.map(([k], i) => `${columnMap[k]}=$${i + 1}`); const values = fields.map(([, v]) => v); values.push(id);
  const r = await pool.query(`UPDATE products SET ${sets.join(',')},updated_at=NOW() WHERE id=$${values.length} RETURNING *`, values); return r.rows[0] ? map(r.rows[0]) : null;
}
export async function deleteProduct(id: string): Promise<boolean> { const r = await pool.query('DELETE FROM products WHERE id=$1', [id]); return r.rowCount === 1; }

export async function listProducts(f: ListFilters) {
  const limit = f.limit; const params: any[] = []; const where: string[] = [];
  const add = (v: any) => { params.push(v); return `$${params.length}` };
  if (f.category) where.push(`category=${add(f.category)}`);
  if (f.minPriceCents !== undefined) where.push(`price_cents>=${add(f.minPriceCents)}`);
  if (f.maxPriceCents !== undefined) where.push(`price_cents<=${add(f.maxPriceCents)}`);
  let sort = 'created_at DESC, id DESC';
  if (f.cursor) {
    const c = parseCursor(f.cursor);
    if (c.mode === 'price') {
      sort = 'price_cents ASC, id ASC';
      where.push(`(price_cents,id)>(${add(c.priceCents)},${add(c.id)})`);
    } else {
      where.push(`(created_at,id)<(${add(c.createdAt)},${add(c.id)})`);
    }
  } else if (f.minPriceCents !== undefined || f.maxPriceCents !== undefined) {
    sort = 'price_cents ASC, id ASC';
  }
  const sql = `SELECT * FROM products ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${sort} LIMIT ${add(limit + 1)}`;
  const r = await pool.query(sql, params); const rows = r.rows.slice(0, limit); const hasMore = r.rows.length > limit;
  let nextCursor: string | undefined;
  if (hasMore) {
    const last = rows[rows.length - 1];
    const mode = sort.startsWith('price') ? 'price' : 'created';
    nextCursor = encodeCursor(
      mode === 'price'
        ? { mode, priceCents: last.price_cents, id: last.id }
        : { mode, createdAt: last.created_at.toISOString(), id: last.id },
    );
  }
  return { items: rows.map(map), nextCursor };
}
