import { listQuerySchema, createProductSchema, updateProductSchema } from './products.schemas.js'
import {
  listProducts,
  listCategories,
  getProduct,
  createProduct,
  updateProduct,
} from './products.service.js'

export async function list(req, res) {
  const query = listQuerySchema.parse(req.query)
  res.json(await listProducts(query))
}

export async function categories(req, res) {
  res.json({ categories: await listCategories() })
}

export async function getOne(req, res) {
  res.json({ product: await getProduct(req.params.id) })
}

export async function create(req, res) {
  const data = createProductSchema.parse(req.body)
  res.status(201).json({ product: await createProduct(data) })
}

export async function update(req, res) {
  const data = updateProductSchema.parse(req.body)
  res.json({ product: await updateProduct(req.params.id, data) })
}
