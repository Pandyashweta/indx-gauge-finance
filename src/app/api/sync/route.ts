import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@/payload.config'

function generateSmoothedHistory(currentPrice: number, days: number = 30): any[] {
  const history = []
  let tempPrice = currentPrice
  const now = new Date()
  for (let i = 0; i < days; i++) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
    history.unshift({
      date: date.toISOString().split('T')[0],
      price: parseFloat(tempPrice.toFixed(2)),
    })
    // Backwards random walk: +/- 1.2% daily changes
    const change = (Math.random() - 0.495) * 0.012
    tempPrice = tempPrice * (1 - change)
  }
  return history
}


export async function GET() {
  try {
    const payload = await getPayload({ config })
    const apiKey = process.env.MARKET_DATA_API_KEY

    // Fetch all cached symbols
    const symbolsResult = await payload.find({
      collection: 'symbols',
      limit: 100,
    })
    const symbols = symbolsResult.docs

    if (symbols.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'No symbols found in cache to sync. Run seed endpoint first.',
      })
    }

    const tickers = symbols.map((s) => s.ticker)
    let syncMode = 'Simulated (Mock Mode)'
    const updatedCount = symbols.length

    if (apiKey && apiKey.trim() !== '') {
      const provider = process.env.MARKET_DATA_PROVIDER || 'twelvedata'
      try {
        if (provider === 'finnhub') {
          console.log(`Attempting to sync using Finnhub API for ${tickers.join(',')}...`)
          
          const quotes: Record<string, any> = {}
          const promises = symbols.map(async (symbol) => {
            try {
              const response = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol.ticker}&token=${apiKey}`)
              const data = await response.json()
              if (data && data.c !== 0 && data.c !== null && data.c !== undefined) {
                quotes[symbol.ticker] = data
              }
            } catch (err) {
              console.error(`Finnhub fetch error for ${symbol.ticker}:`, err)
            }
          })
          await Promise.all(promises)

          for (const symbol of symbols) {
            const quote = quotes[symbol.ticker]
            if (quote) {
              const lastPrice = parseFloat(quote.c)
              const previousClose = parseFloat(quote.pc || symbol.previousClose)
              const changeAbsolute = parseFloat((quote.d ?? (lastPrice - previousClose)).toFixed(2))
              const changePercent = parseFloat((quote.dp ?? ((changeAbsolute / previousClose) * 100)).toFixed(2))
              const dayHigh = quote.h ? parseFloat(quote.h) : lastPrice
              const dayLow = quote.l ? parseFloat(quote.l) : lastPrice

              const priceHistory = generateSmoothedHistory(lastPrice, 30)

              await payload.update({
                collection: 'symbols',
                id: symbol.id,
                data: {
                  lastPrice,
                  previousClose,
                  changeAbsolute,
                  changePercent,
                  dayHigh,
                  dayLow,
                  priceHistory,
                  lastRefreshedAt: new Date().toISOString(),
                },
              })
            }
          }
          syncMode = 'Finnhub API (Live Sync)'
        } else {
          console.log(`Attempting to sync using Twelve Data API for ${tickers.join(',')}...`)
          const tickersCsv = tickers.join(',')
          const url = `https://api.twelvedata.com/quote?symbol=${tickersCsv}&apikey=${apiKey}`
          
          const response = await fetch(url)
          const apiData = await response.json()

          if (apiData && !apiData.status && !apiData.error) {
            for (const symbol of symbols) {
              const quote = apiData[symbol.ticker]
              if (quote && quote.close) {
                const lastPrice = parseFloat(quote.close)
                const previousClose = parseFloat(quote.previous_close || symbol.previousClose)
                const changeAbsolute = parseFloat((lastPrice - previousClose).toFixed(2))
                const changePercent = parseFloat(((changeAbsolute / previousClose) * 100).toFixed(2))
                const dayHigh = quote.high ? parseFloat(quote.high) : lastPrice
                const dayLow = quote.low ? parseFloat(quote.low) : lastPrice
                const volume = quote.volume ? parseInt(quote.volume, 10) : symbol.volume

                const priceHistory = generateSmoothedHistory(lastPrice, 30)

                await payload.update({
                  collection: 'symbols',
                  id: symbol.id,
                  data: {
                    lastPrice,
                    previousClose,
                    changeAbsolute,
                    changePercent,
                    dayHigh,
                    dayLow,
                    volume,
                    priceHistory,
                    lastRefreshedAt: new Date().toISOString(),
                  },
                })
              }
            }
            syncMode = 'Twelve Data API (Live Sync)'
          } else {
            console.warn('API returned status error, falling back to mock fluctuation:', apiData)
            await runSimulation(payload, symbols)
          }
        }
      } catch (apiError) {
        console.error('API request failed, falling back to mock fluctuation:', apiError)
        await runSimulation(payload, symbols)
      }
    } else {
      console.log('No MARKET_DATA_API_KEY found, running simulation...')
      await runSimulation(payload, symbols)
    }

    return NextResponse.json({
      success: true,
      mode: syncMode,
      updatedSymbolsCount: updatedCount,
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error('Error in sync endpoint:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

async function runSimulation(payload: any, symbols: any[]) {
  const todayStr = new Date().toISOString().split('T')[0]

  for (const symbol of symbols) {
    // 0.5% to 1% random walk
    const drift = (Math.random() - 0.47) * (symbol.lastPrice * 0.015)
    const lastPrice = parseFloat(Math.max(1.0, symbol.lastPrice + drift).toFixed(2))
    
    // Recalculate values
    const previousClose = symbol.previousClose
    const changeAbsolute = parseFloat((lastPrice - previousClose).toFixed(2))
    const changePercent = parseFloat(((changeAbsolute / previousClose) * 100).toFixed(2))
    
    const dayHigh = parseFloat(Math.max(symbol.dayHigh || lastPrice, lastPrice).toFixed(2))
    const dayLow = parseFloat(Math.min(symbol.dayLow || lastPrice, lastPrice).toFixed(2))
    const volume = Math.floor(symbol.volume * (0.9 + Math.random() * 0.2)) // fluctuates +-10%

    // Update history
    let priceHistory = Array.isArray(symbol.priceHistory) ? [...symbol.priceHistory] : []
    
    // Avoid double-syncing the same date
    priceHistory = priceHistory.filter((h: any) => h.date !== todayStr)
    priceHistory.push({ date: todayStr, price: lastPrice })
    if (priceHistory.length > 30) {
      priceHistory.shift()
    }

    await payload.update({
      collection: 'symbols',
      id: symbol.id,
      data: {
        lastPrice,
        changeAbsolute,
        changePercent,
        dayHigh,
        dayLow,
        volume,
        priceHistory,
        lastRefreshedAt: new Date().toISOString(),
      },
    })
  }
}
