import { CATEGORIES, getCategoryBySlug } from '@/data/categories'
import { db } from '@/services/db'
import { delay } from '@/utils'

export const categoryService = {
  getAll: async () => {
    await delay()
    return CATEGORIES
  },
  getBySlug: async (slug) => {
    await delay()
    return getCategoryBySlug(slug)
  },
}

export const providerService = {
  getAll: async () => {
    await delay()
    return db.getCollection('providers')
  },
  getById: async (id) => {
    await delay()
    return db.getCollection('providers').find((p) => p.id === id) || null
  },
  getByCategory: async (slug) => {
    await delay()
    return db.getCollection('providers').filter((p) => p.categories?.includes(slug))
  },
  update: async (id, data) => {
    await delay(250, 500)
    let updated = null
    db.updateCollection('providers', (list) =>
      list.map((p) => {
        if (p.id !== id) return p
        updated = { ...p, ...data }
        return updated
      })
    )
    return updated
  },
}
