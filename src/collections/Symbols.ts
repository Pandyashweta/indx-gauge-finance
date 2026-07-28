import type { CollectionConfig } from 'payload'
import { seoFields } from '../fields/seo'

export const Symbols: CollectionConfig = {
  slug: 'symbols',
  admin: {
    useAsTitle: 'ticker',
    defaultColumns: ['ticker', 'companyName', 'lastPrice', 'changePercent', 'lastRefreshedAt'],
  },
  fields: [
    {
      name: 'ticker',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'Stock symbol (e.g. AAPL, SPY)',
      },
    },
    {
      name: 'companyName',
      type: 'text',
      required: true,
    },
    {
      name: 'exchange',
      type: 'text',
      admin: {
        description: 'Exchange name (e.g. NASDAQ, NYSE, AMEX)',
      },
    },
    {
      name: 'sector',
      type: 'relationship',
      relationTo: 'sectors',
      required: true,
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      required: false,
    },
    {
      name: 'lastPrice',
      type: 'number',
      required: true,
    },
    {
      name: 'previousClose',
      type: 'number',
      required: true,
    },
    {
      name: 'changeAbsolute',
      type: 'number',
      required: true,
    },
    {
      name: 'changePercent',
      type: 'number',
      required: true,
    },
    {
      name: 'dayHigh',
      type: 'number',
    },
    {
      name: 'dayLow',
      type: 'number',
    },
    {
      name: 'volume',
      type: 'number',
    },
    {
      name: 'marketCap',
      type: 'number',
    },
    {
      name: 'peRatio',
      type: 'number',
    },
    {
      name: 'dividendYield',
      type: 'number',
    },
    {
      name: 'priceHistory',
      type: 'json',
      admin: {
        description: 'Stores raw JSON of price history data points (e.g. daily, weekly arrays for charting)',
      },
    },
    {
      name: 'lastRefreshedAt',
      type: 'date',
      required: true,
    },
    {
      name: 'plainEnglishSummary',
      type: 'richText',
      label: 'Plain-English Summary ("What this means" callout)',
    },
    {
      name: 'companyOverview',
      type: 'richText',
      label: 'About the Company / ETF',
    },
    seoFields,
  ],
}
