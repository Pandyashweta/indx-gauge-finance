import type { CollectionConfig } from 'payload'
import { seoFields } from '../fields/seo'

export const Comparisons: CollectionConfig = {
  slug: 'comparisons',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'symbolA', 'symbolB', 'slug'],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'Used for URL path (e.g. spy-vs-qqq)',
      },
    },
    {
      name: 'symbolA',
      type: 'relationship',
      relationTo: 'symbols',
      required: true,
    },
    {
      name: 'symbolB',
      type: 'relationship',
      relationTo: 'symbols',
      required: true,
    },
    {
      name: 'verdictSections',
      type: 'richText',
      required: true,
      label: 'Editorial Overview (How they differ, what each is used for, risk & volatility notes)',
    },
    {
      name: 'faq',
      type: 'array',
      label: 'FAQs',
      fields: [
        {
          name: 'question',
          type: 'text',
          required: true,
        },
        {
          name: 'answer',
          type: 'textarea',
          required: true,
        },
      ],
    },
    seoFields,
  ],
}
