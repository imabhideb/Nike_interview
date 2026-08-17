import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { createProduct, deleteProduct, getProduct, listProducts, updateProduct } from './repository';

const createSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(5000).optional(),
  category: z.string().min(1).max(100),
  priceCents: z.number().int().nonnegative(),
  currency: z.string().length(3).optional(),
  stockQuantity: z.number().int().nonnegative().optional(),
});
const updateSchema = createSchema.partial();
const uuid = z.string().uuid();

function parsePriceParam(value: unknown, label: string, badRequest: (message: string) => Error): number | undefined {
  if (value === undefined) return undefined;
  const n = Number(value);
  if (Number.isNaN(n)) throw badRequest(`${label} must be a number`);
  return Math.round(n * 100);
}

export async function productRoutes(app: FastifyInstance) {
  app.post('/products', async (req, res) => {
    const p = createSchema.parse(req.body);
    return res.code(201).send(await createProduct(p));
  });

  app.get('/products/:id', async (req, res) => {
    const id = uuid.parse((req.params as { id: string }).id);
    const p = await getProduct(id);
    if (!p) return res.code(404).send({ error: 'Product not found' });
    return p;
  });

  app.patch('/products/:id', async (req, res) => {
    const id = uuid.parse((req.params as { id: string }).id);
    const p = await updateProduct(id, updateSchema.parse(req.body));
    if (!p) return res.code(404).send({ error: 'Product not found' });
    return p;
  });

  app.delete('/products/:id', async (req, res) => {
    const id = uuid.parse((req.params as { id: string }).id);
    if (!(await deleteProduct(id))) return res.code(404).send({ error: 'Product not found' });
    return res.code(204).send();
  });

  app.get('/products', async (req) => {
    const q = req.query as Record<string, string | undefined>;
    const limit = Math.min(Math.max(Number(q.limit ?? 20), 1), 100);
    const badRequest = (message: string) => req.server.httpErrors.badRequest(message);

    return listProducts({
      category: q.category,
      minPriceCents: parsePriceParam(q.minPrice, 'minPrice', badRequest),
      maxPriceCents: parsePriceParam(q.maxPrice, 'maxPrice', badRequest),
      limit,
      cursor: q.cursor,
    });
  });
}
