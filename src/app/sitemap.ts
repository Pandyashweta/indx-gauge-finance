import { MetadataRoute } from 'next'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://fincue.com' // Production domain placeholder

  const staticUrls = [
    { url: `${baseUrl}/`, lastModified: new Date() },
    { url: `${baseUrl}/budget-calculator`, lastModified: new Date() },
    { url: `${baseUrl}/loan-calculator`, lastModified: new Date() },
    { url: `${baseUrl}/stock-compare`, lastModified: new Date() },
    { url: `${baseUrl}/expense-tracker`, lastModified: new Date() },
    { url: `${baseUrl}/investor-quiz`, lastModified: new Date() },
    { url: `${baseUrl}/about`, lastModified: new Date() },
    { url: `${baseUrl}/how-this-works`, lastModified: new Date() },
    { url: `${baseUrl}/contact`, lastModified: new Date() },
    { url: `${baseUrl}/privacy`, lastModified: new Date() },
    { url: `${baseUrl}/terms`, lastModified: new Date() },
    { url: `${baseUrl}/disclaimer`, lastModified: new Date() },
  ]

  return staticUrls
}
