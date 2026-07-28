import type { CollectionConfig } from 'payload'
import { seoFields } from '../fields/seo'

export const Glossary: CollectionConfig = {
  slug: 'glossary',
  admin: {
    useAsTitle: 'term',
    defaultColumns: ['term', 'slug', 'shortDefinition'],
  },
  fields: [
    {
      name: 'term',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'URL path friendly (e.g. pe-ratio)',
      },
    },
    {
      name: 'shortDefinition',
      type: 'textarea',
      required: true,
      admin: {
        description: 'Max 250 characters, shown on inline hovers and preview tooltips',
      },
    },
    {
      name: 'longExplanation',
      type: 'richText',
      label: 'Long Explanation & Context',
    },
    {
      name: 'example',
      type: 'text',
      label: 'Real-World Example',
      admin: {
        description: 'A concrete example demonstrating the term in use',
      },
    },
    {
      name: 'relatedTerms',
      type: 'relationship',
      relationTo: 'glossary',
      hasMany: true,
      label: 'Related Terms',
    },
    {
      name: 'relatedGuide',
      type: 'relationship',
      relationTo: 'guides',
      label: 'Related How-to Guide',
    },
    seoFields,
  ],
}
