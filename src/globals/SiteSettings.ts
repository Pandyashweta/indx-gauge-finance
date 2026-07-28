import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  fields: [
    {
      name: 'siteName',
      type: 'text',
      required: true,
      defaultValue: 'Indx',
    },
    {
      name: 'siteUrl',
      type: 'text',
      required: true,
      defaultValue: 'http://localhost:3000',
    },
    {
      name: 'defaultMetaTitle',
      type: 'text',
      required: true,
      defaultValue: 'Indx — Understand the market without the noise',
    },
    {
      name: 'defaultMetaDescription',
      type: 'textarea',
      required: true,
      defaultValue: 'A beginner-friendly financial dashboard providing plain-language explanations of stock market indicators, sectors, and historical price charts.',
    },
    {
      name: 'defaultOgImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'announcementBar',
      type: 'group',
      fields: [
        {
          name: 'show',
          type: 'checkbox',
          defaultValue: false,
          label: 'Show Announcement Bar',
        },
        {
          name: 'text',
          type: 'text',
          label: 'Announcement Text',
        },
      ],
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Custom Scripts',
          fields: [
            {
              name: 'headScripts',
              type: 'code',
              admin: {
                language: 'html',
                description: 'HTML scripts injected into <head> (e.g. GA4, Google Search Console, Hotjar)',
              },
            },
            {
              name: 'bodyStartScripts',
              type: 'code',
              admin: {
                language: 'html',
                description: 'HTML scripts injected right after <body> starts',
              },
            },
            {
              name: 'bodyEndScripts',
              type: 'code',
              admin: {
                language: 'html',
                description: 'HTML scripts injected right before </body> closes',
              },
            },
          ],
        },
        {
          label: 'Footer & Socials',
          fields: [
            {
              name: 'footerDisclosureText',
              type: 'textarea',
              required: true,
              defaultValue: 'Prices shown are delayed and provided for educational purposes only — not real-time, not investment advice, and not a recommendation to buy or sell. Indx is an independent learning resource. We are not a brokerage and do not execute trades.',
            },
            {
              name: 'socialLinks',
              type: 'array',
              fields: [
                {
                  name: 'platform',
                  type: 'select',
                  options: [
                    { label: 'Twitter / X', value: 'twitter' },
                    { label: 'LinkedIn', value: 'linkedin' },
                    { label: 'GitHub', value: 'github' },
                  ],
                  required: true,
                },
                {
                  name: 'url',
                  type: 'text',
                  required: true,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
