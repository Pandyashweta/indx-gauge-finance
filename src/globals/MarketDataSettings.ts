import type { GlobalConfig } from 'payload'

export const MarketDataSettings: GlobalConfig = {
  slug: 'market-data-settings',
  label: 'Market Data Settings',
  fields: [
    {
      name: 'provider',
      type: 'select',
      options: [
        { label: 'Twelve Data', value: 'twelvedata' },
        { label: 'Finnhub', value: 'finnhub' },
        { label: 'Alpha Vantage', value: 'alphavantage' },
      ],
      defaultValue: 'twelvedata',
      required: true,
    },
    {
      name: 'apiKeyEnvVarName',
      type: 'text',
      required: true,
      defaultValue: 'MARKET_DATA_API_KEY',
      admin: {
        description: 'Name of the environment variable holding the API key (e.g. MARKET_DATA_API_KEY)',
      },
    },
    {
      name: 'refreshIntervalMinutes',
      type: 'number',
      required: true,
      defaultValue: 15,
    },
    {
      name: 'dataDelayDisclosureText',
      type: 'richText',
      required: true,
      admin: {
        description: 'The global disclosure text that will be rendered inside the MarketDisclosure component.',
      },
    },
  ],
}
