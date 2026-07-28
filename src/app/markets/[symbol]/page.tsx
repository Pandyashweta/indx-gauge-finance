import React from 'react'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@/payload.config'
import LiveSymbolDetailDashboard from '@/components/LiveSymbolDetailDashboard'
import MarketDisclosure from '@/components/MarketDisclosure'

type SymbolDetailPageProps = {
  params: Promise<{
    symbol: string
  }>
}

export const revalidate = 300 // Revalidate page every 5 minutes

export async function generateMetadata({ params }: SymbolDetailPageProps) {
  const payload = await getPayload({ config })
  const { symbol } = await params
  
  const currentSymbolRes = await payload.find({
    collection: 'symbols',
    where: {
      ticker: { equals: symbol.toUpperCase() },
    },
    limit: 1,
  })
  const currentSymbol = currentSymbolRes.docs[0]

  if (!currentSymbol) {
    return {
      title: 'Symbol Not Found | GAUGE.',
    }
  }

  return {
    title: `${currentSymbol.ticker}: ${currentSymbol.companyName} Delayed Chart & Specs | GAUGE.`,
    description: `Understand ${currentSymbol.companyName} (${currentSymbol.ticker}) performance. Learn key metrics like P/E ratios and dividend yields with plain-English guides.`,
  }
}

export default async function SymbolDetailPage({ params }: SymbolDetailPageProps) {
  const payload = await getPayload({ config })
  const { symbol } = await params

  // 1. Fetch current symbol details
  const currentSymbolRes = await payload.find({
    collection: 'symbols',
    where: {
      ticker: { equals: symbol.toUpperCase() },
    },
    limit: 1,
  })
  const currentSymbol = currentSymbolRes.docs[0]

  if (!currentSymbol) {
    notFound()
  }

  // 2. Fetch all symbols for Left Sidebar
  const allSymbolsRes = await payload.find({
    collection: 'symbols',
    limit: 100,
    sort: 'ticker',
  })
  const allSymbols = allSymbolsRes.docs

  const sidebarItems = allSymbols.map((s) => ({
    ticker: s.ticker,
    companyName: s.companyName,
    lastPrice: s.lastPrice,
    changePercent: s.changePercent,
  }))

  // 3. Fetch glossary definitions to power tooltips
  const glossaryRes = await payload.find({
    collection: 'glossary',
    limit: 100,
  })
  const glossaryMap: Record<string, string> = {}
  glossaryRes.docs.forEach((g) => {
    glossaryMap[g.slug] = g.shortDefinition
  })

  // 4. Fetch similar symbols in the same sector (limit 4)
  const sectorId = typeof currentSymbol.sector === 'object' ? currentSymbol.sector.id : currentSymbol.sector
  const similarRes = await payload.find({
    collection: 'symbols',
    where: {
      and: [
        { sector: { equals: sectorId } },
        { ticker: { not_equals: currentSymbol.ticker } },
      ],
    },
    limit: 4,
  })
  const similarSymbols = similarRes.docs

  // 5. Fetch related guides (limit 3) for internal linking
  const guidesRes = await payload.find({
    collection: 'guides',
    limit: 3,
  })
  const relatedGuides = guidesRes.docs

  return (
    <LiveSymbolDetailDashboard
      initialSymbol={JSON.parse(JSON.stringify(currentSymbol))}
      sidebarItems={JSON.parse(JSON.stringify(sidebarItems))}
      glossaryMap={glossaryMap}
      similarSymbols={JSON.parse(JSON.stringify(similarSymbols))}
      relatedGuides={JSON.parse(JSON.stringify(relatedGuides))}
      disclosure={<MarketDisclosure />}
    />
  )
}

