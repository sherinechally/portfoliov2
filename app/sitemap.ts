import type { MetadataRoute } from 'next'
import { portfolio } from '@/lib/portfolio-data'
import { siteUrl } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', ...portfolio.projects.map((project) => `/projects/${project.slug}`)].map((path) => ({ url: `${siteUrl}${path}` }))
}
