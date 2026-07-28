import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@/payload.config'

function toLexical(text: string) {
  const paragraphs = text.split('\n\n')
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      children: paragraphs.map((p) => ({
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        children: [
          {
            type: 'text',
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text: p,
            version: 1,
          },
        ],
        direction: 'ltr',
      })),
      direction: 'ltr',
    },
  }
}

function generatePriceHistory(startPrice: number, points = 30) {
  const history = []
  let currentPrice = startPrice
  const now = new Date()
  for (let i = points - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(now.getDate() - i)
    const change = (Math.random() - 0.45) * (startPrice * 0.02)
    currentPrice = Math.max(1.0, parseFloat((currentPrice + change).toFixed(2)))
    history.push({
      date: d.toISOString().split('T')[0],
      price: currentPrice,
    })
  }
  return history
}

export async function GET() {
  try {
    const payload = await getPayload({ config })

    console.log('Clearing database...')
    // Delete existing data to prevent duplicate keys
    await payload.delete({ collection: 'comparisons', where: { id: { exists: true } } })
    await payload.delete({ collection: 'symbols', where: { id: { exists: true } } })
    await payload.delete({ collection: 'glossary', where: { id: { exists: true } } })
    await payload.delete({ collection: 'guides', where: { id: { exists: true } } })
    await payload.delete({ collection: 'posts', where: { id: { exists: true } } })
    await payload.delete({ collection: 'pages', where: { id: { exists: true } } })
    await payload.delete({ collection: 'sectors', where: { id: { exists: true } } })

    // 1. Create Admin User
    console.log('Seeding Admin User...')
    const usersList = await payload.find({ collection: 'users' })
    let adminUser
    if (usersList.docs.length === 0) {
      adminUser = await payload.create({
        collection: 'users',
        data: {
          email: 'admin@indx.com',
          password: 'adminpassword123',
          role: 'admin',
        },
      })
    } else {
      adminUser = usersList.docs[0]
    }

    // 2. Create 11 Sectors
    console.log('Seeding Sectors...')
    const sectorData = [
      { name: 'Technology', slug: 'technology', icon: 'Cpu', desc: 'Companies engaged in technology research, semiconductor design, hardware manufacture, and software development.' },
      { name: 'Healthcare', slug: 'healthcare', icon: 'Heart', desc: 'Pharmaceutical manufacturers, medical device creators, clinical research firms, and hospital operators.' },
      { name: 'Financials', slug: 'financials', icon: 'Briefcase', desc: 'Banks, investment brokerages, insurance providers, and payment processors powering global trade.' },
      { name: 'Energy', slug: 'energy', icon: 'Flame', desc: 'Oil explorers, gas producers, pipeline operators, and renewable energy utility companies.' },
      { name: 'Consumer Discretionary', slug: 'consumer-discretionary', icon: 'ShoppingBag', desc: 'Automobile manufacturers, retail stores, hotels, restaurants, and entertainment venues.' },
      { name: 'Consumer Staples', slug: 'consumer-staples', icon: 'Apple', desc: 'Makers of essential food products, household supplies, hygiene goods, and superstore retailers.' },
      { name: 'Industrials', slug: 'industrials', icon: 'Wrench', desc: 'Aerospace manufacturing, defense engineering, construction machinery, and transport logistics.' },
      { name: 'Utilities', slug: 'utilities', icon: 'Zap', desc: 'Water suppliers, gas utilities, power grid grids, and electricity generators.' },
      { name: 'Real Estate', slug: 'real-estate', icon: 'Home', desc: 'Real Estate Investment Trusts (REITs), commercial property owners, and housing developers.' },
      { name: 'Communication Services', slug: 'communication-services', icon: 'Phone', desc: 'Internet service providers, television channels, social networks, and mobile carriers.' },
      { name: 'Materials', slug: 'materials', icon: 'Layers', desc: 'Companies producing chemicals, construction materials, glass, paper, forest products, and metal/mining groups.' },
    ]

    const sectorsMap: Record<string, any> = {}
    for (const sec of sectorData) {
      const created = await payload.create({
        collection: 'sectors',
        data: {
          name: sec.name,
          slug: sec.slug,
          icon: sec.icon,
          description: toLexical(sec.desc),
          faq: [
            { question: `What is included in the ${sec.name} sector?`, answer: `The ${sec.name} sector comprises businesses offering products and services related to ${sec.desc.toLowerCase()}` },
            { question: `Why does the ${sec.name} sector fluctuate?`, answer: `Fluctuations in the ${sec.name} sector are driven by economic cycles, consumer sentiment changes, interest rates, and industry innovations.` },
          ],
        },
      })
      sectorsMap[sec.slug] = created.id
    }
    ;(global as any).sectorsMapForDebug = sectorsMap



    // 3. Create Expanded Ticker Symbols
    console.log('Seeding Ticker Symbols...')
    const symbolList = [
      // Technology
      { ticker: 'AAPL', name: 'Apple Inc.', exchange: 'NASDAQ', sector: 'technology', price: 175.43, prev: 174.12, cap: 2750000000000, pe: 28.5, div: 0.55, vol: 52000000 },
      { ticker: 'MSFT', name: 'Microsoft Corporation', exchange: 'NASDAQ', sector: 'technology', price: 420.55, prev: 423.80, cap: 3120000000000, pe: 36.2, div: 0.71, vol: 23000000 },
      { ticker: 'NVDA', name: 'NVIDIA Corporation', exchange: 'NASDAQ', sector: 'technology', price: 875.12, prev: 850.33, cap: 2180000000000, pe: 72.8, div: 0.02, vol: 41000000 },
      { ticker: 'ASML', name: 'ASML Holding N.V.', exchange: 'NASDAQ', sector: 'technology', price: 920.40, prev: 915.60, cap: 380000000000, pe: 41.5, div: 0.72, vol: 1500000 },
      
      // Healthcare
      { ticker: 'JNJ', name: 'Johnson & Johnson', exchange: 'NYSE', sector: 'healthcare', price: 155.80, prev: 156.40, cap: 375000000000, pe: 15.3, div: 3.08, vol: 8000000 },
      { ticker: 'LLY', name: 'Eli Lilly and Company', exchange: 'NYSE', sector: 'healthcare', price: 740.10, prev: 730.05, cap: 700000000000, pe: 115.4, div: 0.70, vol: 3500000 },
      
      // Financials
      { ticker: 'JPM', name: 'JPMorgan Chase & Co.', exchange: 'NYSE', sector: 'financials', price: 195.30, prev: 192.15, cap: 560000000000, pe: 11.8, div: 2.25, vol: 11000000 },
      { ticker: 'BAC', name: 'Bank of America Corporation', exchange: 'NYSE', sector: 'financials', price: 37.45, prev: 37.80, cap: 295000000000, pe: 9.4, div: 2.56, vol: 38000000 },
      
      // Energy
      { ticker: 'XOM', name: 'Exxon Mobil Corporation', exchange: 'NYSE', sector: 'energy', price: 118.22, prev: 116.50, cap: 470000000000, pe: 12.5, div: 3.21, vol: 16000000 },
      { ticker: 'CVX', name: 'Chevron Corporation', exchange: 'NYSE', sector: 'energy', price: 158.40, prev: 159.90, cap: 298000000000, pe: 13.1, div: 4.10, vol: 9000000 },
      
      // Consumer Discretionary
      { ticker: 'AMZN', name: 'Amazon.com, Inc.', exchange: 'NASDAQ', sector: 'consumer-discretionary', price: 180.15, prev: 178.50, cap: 1870000000000, pe: 61.2, div: 0.00, vol: 33000000 },
      { ticker: 'TSLA', name: 'Tesla, Inc.', exchange: 'NASDAQ', sector: 'consumer-discretionary', price: 172.90, prev: 177.40, cap: 55000000000, pe: 42.6, div: 0.00, vol: 81000000 },
      { ticker: 'SONY', name: 'Sony Group Corporation', exchange: 'NYSE', sector: 'consumer-discretionary', price: 85.50, prev: 84.90, cap: 105000000000, pe: 16.2, div: 0.65, vol: 1200000 },
      { ticker: 'MC.PA', name: 'LVMH Moët Hennessy Louis Vuitton', exchange: 'Euronext Paris', sector: 'consumer-discretionary', price: 880.00, prev: 884.20, cap: 440000000000, pe: 24.8, div: 1.48, vol: 450000 },
      
      // Consumer Staples
      { ticker: 'WMT', name: 'Walmart Inc.', exchange: 'NYSE', sector: 'consumer-staples', price: 60.12, prev: 59.85, cap: 48000000000, pe: 27.2, div: 1.39, vol: 15000000 },
      { ticker: 'PG', name: 'The Procter & Gamble Company', exchange: 'NYSE', sector: 'consumer-staples', price: 162.50, prev: 161.40, cap: 385000000000, pe: 26.5, div: 2.42, vol: 6200000 },
      
      // Industrials
      { ticker: 'GE', name: 'General Electric Aerospace', exchange: 'NYSE', sector: 'industrials', price: 156.70, prev: 155.05, cap: 170000000000, pe: 21.0, div: 0.72, vol: 7100000 },
      
      // Utilities
      { ticker: 'NEE', name: 'NextEra Energy, Inc.', exchange: 'NYSE', sector: 'utilities', price: 63.80, prev: 64.20, cap: 131000000000, pe: 16.9, div: 3.22, vol: 9500000 },
      
      // Real Estate
      { ticker: 'PLD', name: 'Prologis, Inc.', exchange: 'NYSE', sector: 'real-estate', price: 120.45, prev: 121.90, cap: 111000000000, pe: 43.1, div: 3.19, vol: 3200000 },
      
      // Communication Services
      { ticker: 'GOOGL', name: 'Alphabet Inc.', exchange: 'NASDAQ', sector: 'communication-services', price: 151.60, prev: 150.10, cap: 1890000000000, pe: 25.1, div: 0.53, vol: 26000000 },
      
      // Materials
      { ticker: 'LIN', name: 'Linde plc', exchange: 'NYSE', sector: 'materials', price: 460.50, prev: 458.20, cap: 220000000000, pe: 32.1, div: 1.25, vol: 1800000 },
      { ticker: 'FCX', name: 'Freeport-McMoRan Inc.', exchange: 'NYSE', sector: 'materials', price: 48.20, prev: 49.10, cap: 68000000000, pe: 28.9, div: 1.24, vol: 8500000 },

      // Indian Stocks (NSE)
      { ticker: 'RELIANCE.NS', name: 'Reliance Industries Limited', exchange: 'NSE', sector: 'energy', price: 35.30, prev: 35.15, cap: 240000000000, pe: 26.1, div: 0.35, vol: 6200000 },
      { ticker: 'TCS.NS', name: 'Tata Consultancy Services', exchange: 'NSE', sector: 'technology', price: 47.20, prev: 47.95, cap: 170000000000, pe: 29.3, div: 1.15, vol: 2200000 },
      { ticker: 'HDFCBANK.NS', name: 'HDFC Bank Limited', exchange: 'NSE', sector: 'financials', price: 19.70, prev: 19.55, cap: 150000000000, pe: 16.8, div: 0.95, vol: 14500000 },
      { ticker: 'INFY.NS', name: 'Infosys Limited', exchange: 'NSE', sector: 'technology', price: 18.50, prev: 18.30, cap: 75000000000, pe: 24.2, div: 1.85, vol: 8100000 },
      { ticker: 'TATAMOTORS.NS', name: 'Tata Motors Limited', exchange: 'NSE', sector: 'consumer-discretionary', price: 11.35, prev: 11.10, cap: 45000000000, pe: 15.5, div: 0.60, vol: 9500000 },

      // Broad Market ETFs
      { ticker: 'SPY', name: 'SPDR S&P 500 ETF Trust', exchange: 'NYSEARCA', sector: 'financials', price: 510.20, prev: 508.80, cap: 502000000000, pe: 22.1, div: 1.32, vol: 72000000 },
      { ticker: 'QQQ', name: 'Invesco QQQ Trust Series 1', exchange: 'NASDAQ', sector: 'technology', price: 438.40, prev: 440.10, cap: 225000000000, pe: 34.5, div: 0.58, vol: 48000000 },
      { ticker: 'IWM', name: 'iShares Russell 2000 ETF', exchange: 'NYSEARCA', sector: 'financials', price: 202.10, prev: 200.40, cap: 55000000000, pe: 18.2, div: 1.62, vol: 32000000 },
    ]

    const symbolsMap: Record<string, any> = {}
    for (const sym of symbolList) {
      const changeAbs = parseFloat((sym.price - sym.prev).toFixed(2))
      const changePct = parseFloat(((changeAbs / sym.prev) * 100).toFixed(2))
      const high = parseFloat((sym.price * 1.01).toFixed(2))
      const low = parseFloat((sym.price * 0.99).toFixed(2))
      const history = generatePriceHistory(sym.price, 30)

      const created = await payload.create({
        collection: 'symbols',
        data: {
          ticker: sym.ticker,
          companyName: sym.name,
          exchange: sym.exchange,
          sector: sectorsMap[sym.sector] || sectorsMap['technology'], // fallback
          lastPrice: sym.price,
          previousClose: sym.prev,
          changeAbsolute: changeAbs,
          changePercent: changePct,
          dayHigh: high,
          dayLow: low,
          volume: sym.vol,
          marketCap: sym.cap,
          peRatio: sym.pe,
          dividendYield: sym.div,
          priceHistory: history,
          lastRefreshedAt: new Date().toISOString(),
          plainEnglishSummary: toLexical(`[EDITOR: verify + fill] Plain English description of ${sym.name} (${sym.ticker}):\n\n- How it behaves: Typically movements correlate with general market cycles.\n- Key stats context: A P/E ratio of ${sym.pe} indicates market valuation expectations. Dividend yield of ${sym.div}% provides income metrics.`),
          companyOverview: toLexical(`[EDITOR: verify + fill] Comprehensive corporate profile of ${sym.name}. Headquartered in the USA, operating globally, and categorized under the ${sym.sector} industry segment.`),
        },
      })
      symbolsMap[sym.ticker] = created.id
    }

    // 4. Seed Glossary (15+ terms)
    console.log('Seeding Glossary...')
    const glossaryTerms = [
      { term: 'Market cap', slug: 'market-cap', short: 'Total dollar market value of a company\'s outstanding shares, calculated by multiplying shares outstanding by price.', long: 'Market capitalization allows investors to understand the relative size of a company versus others. Large-cap stocks have $10B+ market values, mid-caps are between $2B and $10B, and small-caps are under $2B.', ex: 'Apple (AAPL) has a market cap of over $2.7 Trillion, representing the highest valuation on US exchanges.' },
      { term: 'P/E ratio', slug: 'pe-ratio', short: 'Price-to-Earnings Ratio. Measures a company\'s current share price relative to its per-share earnings.', long: 'The P/E ratio is a primary valuation multiple. A high P/E could mean the stock is overvalued or that investors anticipate high future growth rates. A low P/E could indicate undervaluation or poor earnings prospects.', ex: 'If a stock is priced at $100 and earns $5 per share, its P/E ratio is 20 ($100 / $5).' },
      { term: 'Dividend yield', slug: 'dividend-yield', short: 'Financial ratio showing how much a company pays out in dividends each year relative to its share price.', long: 'Calculated by dividing the annual dividend amount by the current share price. High-dividend stocks are popular for income-focused portfolios, though high yields can sometimes signal corporate stress.', ex: 'A company trading at $100 paying $3 in annual dividends has a 3% dividend yield.' },
      { term: 'Volatility', slug: 'volatility', short: 'Statistical measure of the dispersion of returns for a given security or market index.', long: 'High volatility represents wider and more frequent price swings. Beginners should watch volatility to understand short-term risk levels before selecting stocks.', ex: 'Growth stocks like TSLA tend to have higher price volatility than staple stocks like PG.' },
      { term: 'Bid-ask spread', slug: 'bid-ask-spread', short: 'Difference between the highest price a buyer is willing to pay and the lowest price a seller is willing to accept.', long: 'Highly traded stocks have very tight spreads (pennies), while rarely traded stocks may have wider spreads, increasing transaction costs.', ex: 'If buy orders sit at $10.00 and sell orders sit at $10.02, the bid-ask spread is $0.02.' },
      { term: '52-week high/low', slug: '52-week-high-low', short: 'The highest and lowest price at which a security has traded during the past year.', long: 'Investors use this range as a reference point for evaluating a stock\'s current price and trend relative to its historical performance.', ex: 'If a stock trades at $150, and its 52-week range is $100 to $180, it is trading in the upper half of its yearly range.' },
      { term: 'Volume', slug: 'volume', short: 'The number of shares traded in a security or an entire market during a given period of time.', long: 'Higher volume signals greater liquidity and interest, making it easier to trade shares without impacting prices.', ex: 'SPY trades millions of shares daily, indicating extremely high volume and liquidity.' },
      { term: 'Beta', slug: 'beta', short: 'Measure of a stock\'s volatility or systematic risk in comparison to the market as a whole.', long: 'A Beta of 1.0 means the stock moves with the market. Beta > 1.0 indicates higher sensitivity (moves more than the market), while Beta < 1.0 indicates lower sensitivity.', ex: 'Utility stocks often have a beta around 0.5, moving much less than high-tech stocks (beta > 1.3).' },
      { term: 'EPS', slug: 'eps', short: 'Earnings Per Share. Net income divided by total outstanding shares.', long: 'EPS measures profitability on a per-share basis. Growing EPS is usually positive for stock valuation over the long term.', ex: 'A company with $10M profit and 2M shares has an EPS of $5.00.' },
      { term: 'Ticker symbol', slug: 'ticker-symbol', short: 'An arrangement of characters representing a particular security listed on an exchange.', long: 'Ticker symbols identify financial assets on exchanges. On US exchanges, tickers usually range from 1 to 4 letters.', ex: 'AAPL is the ticker symbol for Apple Inc. on NASDAQ.' },
      { term: 'Bull/bear market', slug: 'bull-bear-market', short: 'Bull market refers to rising prices; Bear market refers to falling prices (typically 20% or more drop).', long: 'Bull markets represent economic growth and optimism. Bear markets represent economic contractions, pessimism, and risk-off environments.', ex: 'The 2008 financial crisis triggered a major bear market, which was followed by a decade-long bull market.' },
      { term: 'Blue-chip stock', slug: 'blue-chip-stock', short: 'Stock of a large, well-established, and financially sound company with a history of reliable performance.', long: 'Blue-chips are considered safer investments due to stable earnings, cash flows, and consistent dividend payouts.', ex: 'JPMorgan Chase (JPM) and Walmart (WMT) are blue-chip companies.' },
      { term: 'Index fund', slug: 'index-fund', short: 'Portfolio constructed to match or track the components of a financial market index.', long: 'Index funds provide broad diversification at very low cost, tracking benchmarks like the S&P 500 index.', ex: 'SPY is an ETF index fund tracking the S&P 500.' },
      { term: 'ETF', slug: 'etf', short: 'Exchange Traded Fund. A basket of securities that trades on an exchange like a single stock.', long: 'ETFs allow investors to buy broad sectors, commodities, or indexes in a single trade, offering high diversification and liquidity.', ex: 'QQQ is an ETF tracking the Nasdaq-100 index.' },
      { term: 'Sector rotation', slug: 'sector-rotation', short: 'Investment strategy shifting capital from one industry sector to another based on economic cycles.', long: 'During recessions, capital rotates into defensive sectors (Staples, Utilities). During growth phases, capital shifts to cyclical/growth sectors (Tech, Discretionary).', ex: 'Rotating funds out of Tech and into Utilities when anticipating interest rate changes.' },
    ]

    for (const term of glossaryTerms) {
      await payload.create({
        collection: 'glossary',
        data: {
          term: term.term,
          slug: term.slug,
          shortDefinition: term.short,
          longExplanation: toLexical(term.long),
          example: term.ex,
          relatedTerms: [], // can link later
        },
      })
    }

    // 5. Seed comparisons (8 pairs)
    console.log('Seeding Comparisons...')
    const comparisonData = [
      { title: 'SPY vs QQQ: S&P 500 vs Nasdaq-100', slug: 'spy-vs-qqq', symA: 'SPY', symB: 'QQQ' },
      { title: 'Growth ETFs vs Value ETFs: Primary Styles Compared', slug: 'growth-etfs-vs-value-etfs', symA: 'QQQ', symB: 'IWM' }, // Mocking Styles
      { title: 'AAPL vs MSFT: The Two Tech Titans', slug: 'aapl-vs-msft', symA: 'AAPL', symB: 'MSFT' },
      { title: 'Dividend vs Growth: High Yield vs Rapid Growth', slug: 'dividend-vs-growth', symA: 'JNJ', symB: 'NVDA' },
      { title: 'JPM vs BAC: Competing Mega Banks', slug: 'jpm-vs-bac', symA: 'JPM', symB: 'BAC' },
      { title: 'Bonds vs Stocks: Index Fund Diversification', slug: 'spy-vs-iwm', symA: 'SPY', symB: 'IWM' },
      { title: 'Domestic vs Small Cap Indices: Large vs Small Cap', slug: 'spy-vs-iwm', slugOverride: 'spy-vs-iwm-cap', symA: 'SPY', symB: 'IWM' },
      { title: 'AAPL vs NVDA: Tech Giants Compared', slug: 'aapl-vs-nvda', symA: 'AAPL', symB: 'NVDA' },
    ]

    for (const comp of comparisonData) {
      const idA = symbolsMap[comp.symA]
      const idB = symbolsMap[comp.symB]
      if (idA && idB) {
        await payload.create({
          collection: 'comparisons',
          data: {
            title: comp.title,
            slug: comp.slugOverride || comp.slug,
            symbolA: idA,
            symbolB: idB,
            verdictSections: toLexical(`[EDITOR: verify + fill] Quantitative & Qualitative Comparison Outline for ${comp.title}:\n\n- How they differ: Symbol A (${comp.symA}) focuses on one style, while Symbol B (${comp.symB}) captures another sector mix.\n- Key stats side-by-side: Under the table, look at P/E differences. Apple and Microsoft trade at different valuation cycles.\n- Risk & Volatility: One has higher exposure to tech multipliers, the other provides broader sector diversification.`),
            faq: [
              { question: `Which fund is more volatile?`, answer: `Historically, the technology index has exhibited higher volatility than the broad S&P 500 index due to high tech growth dynamics.` },
              { question: `Do these pay dividends?`, answer: `Yes, both pay dividends, though the yields vary significantly based on their asset compositions.` },
            ],
          },
        })
      }
    }

    // 6. Seed Guides (8 guides)
    console.log('Seeding Guides...')
    const guidesData = [
      { title: 'How to Read a Stock Chart for Beginners', slug: 'how-to-read-stock-chart', excerpt: 'Learn the absolute basics of reading price charts, timeframes, and understanding lines.' },
      { title: 'What Is Market Cap and Why It Matters', slug: 'what-is-market-cap', excerpt: 'Demystifying capitalization categories and why size matters for portfolio risk.' },
      { title: 'P/E Ratio Explained Simply', slug: 'pe-ratio-explained', excerpt: 'How the price-to-earnings multiple helps you compare valuations.' },
      { title: 'Dividend Yield: What It Means and Why It Changes', slug: 'dividend-yield-explained', excerpt: 'A guide to income investing and understanding yields.' },
      { title: 'ETFs vs Individual Stocks: The Basics', slug: 'etfs-vs-stocks-basics', excerpt: 'Comparing diversification benefits of baskets versus single equities.' },
      { title: 'Why Stock Prices Move Day to Day', slug: 'why-stock-prices-move', excerpt: 'How demand, news, supply, and interest rates drive pricing.' },
      { title: 'How to Compare Two Stocks Without Guessing', slug: 'how-to-compare-stocks', excerpt: 'A step-by-step beginners checklist for stock comparisons.' },
      { title: 'Reading an Earnings Report as a Beginner', slug: 'reading-earnings-report-beginner', excerpt: 'How to identify revenue, profits, and guides in quarterly reports.' },
    ]

    for (const guide of guidesData) {
      await payload.create({
        collection: 'guides',
        data: {
          title: guide.title,
          slug: guide.slug,
          excerpt: guide.excerpt,
          content: toLexical(`[EDITOR: verify + fill] Learning Guide Outline for "${guide.title}":\n\n## Introduction\nWelcome to beginner-friendly investing fundamentals. In this guide, we break down core concepts step by step.\n\n## Section 1: The Basics\n- Key definitions and context.\n- Reading charts or stats tables.\n- Common errors beginners make.\n\n## Section 2: Real-World Applications\n- Example stock behaviors.\n- Checklist for comparing indicators.\n\n## Summary\nAlways review multiple parameters. Never make decisions based on a single metric.`),
          author: adminUser.id,
          tags: [{ tag: 'Investing 101' }, { tag: 'Tutorials' }],
          publishedAt: new Date().toISOString(),
        },
      })
    }

    // 7. Seed Blog Recaps (1 post)
    console.log('Seeding Blog Posts...')
    await payload.create({
      collection: 'posts',
      data: {
        title: 'Weekly Market Recap',
        slug: 'weekly-market-recap',
        excerpt: 'A neutral, plain-language summary of major index movements and sector rotation during the past week.',
        content: toLexical(`[EDITOR: verify + fill] Weekly Market Commentary:\n\n## Broad Market Indices Overview\nMajor stock indices experienced moderate movement this week. Sector rotations were visible between tech and defensive options like staples.\n\n## Important Sector Highlights\n- Technology: Active trading driven by earnings commentary.\n- Utilities: Stable returns correlating with interest rate discussions.\n- Healthcare: Steady performance.\n\n*Disclaimer: This commentary is purely educational and does not constitute investment advice.*`),
        author: adminUser.id,
        tags: [{ tag: 'Market Recap' }, { tag: 'Weekly' }],
        publishedAt: new Date().toISOString(),
      },
    })

    // 8. Seed Globals
    console.log('Seeding Globals...')
    await payload.updateGlobal({
      slug: 'market-data-settings',
      data: {
        provider: 'twelvedata',
        apiKeyEnvVarName: 'MARKET_DATA_API_KEY',
        refreshIntervalMinutes: 15,
        dataDelayDisclosureText: toLexical('Prices shown are delayed by approximately 15 minutes. Data is provided for educational and reference purposes only. Indx does not facilitate trading, and nothing on this site should be framed as financial advice.'),
      },
    })

    await payload.updateGlobal({
      slug: 'site-settings',
      data: {
        siteName: 'Indx',
        siteUrl: 'http://localhost:3000',
        defaultMetaTitle: 'Indx — Understand the market without the noise',
        defaultMetaDescription: 'A beginner-friendly financial dashboard providing plain-language explanations of stock market indicators, sectors, and historical price charts.',
        footerDisclosureText: 'Prices shown are delayed and provided for educational purposes only — not real-time, not investment advice, and not a recommendation to buy or sell. Indx is an independent learning resource. We are not a brokerage and do not execute trades.',
        announcementBar: {
          show: true,
          text: 'Welcome to Indx — Learn how the stock market works in plain English.',
        },
        socialLinks: [
          { platform: 'twitter', url: 'https://x.com/indx_finance' },
          { platform: 'github', url: 'https://github.com/indx' },
        ],
      },
    })

    console.log('Seeding completed successfully!')
    return NextResponse.json({ success: true, message: 'Database seeded successfully!' })
  } catch (error: any) {
    console.error('Error during seeding:', error)
    return NextResponse.json({
      success: false,
      error: error.message,
      sectorsMap: (global as any).sectorsMapForDebug || null,
      stack: error.stack,
    }, { status: 500 })
  }
}
