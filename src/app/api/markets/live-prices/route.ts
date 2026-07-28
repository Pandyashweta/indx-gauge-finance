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
    const provider = process.env.MARKET_DATA_PROVIDER || 'twelvedata'

    // Fetch all symbols from database
    const symbolsResult = await payload.find({
      collection: 'symbols',
      limit: 100,
    })
    const symbols = symbolsResult.docs

    if (symbols.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'No symbols found to update.',
      })
    }

    // Determine cache freshness based on the first symbol
    const firstSymbol = symbols[0]
    const lastRefresh = new Date(firstSymbol.lastRefreshedAt || 0).getTime()
    const cacheAgeMinutes = (Date.now() - lastRefresh) / (1000 * 60)
    const shouldSyncFromApi = cacheAgeMinutes >= 3 && apiKey && apiKey.trim() !== ''

    const todayStr = new Date().toISOString().split('T')[0]
    const updatedSymbols = []

    if (shouldSyncFromApi) {
      console.log(`Live prices cache expired (${cacheAgeMinutes.toFixed(1)}m old). Syncing fresh quotes from ${provider} API...`)
      
      try {
        if (provider === 'finnhub') {
          const quotes: Record<string, any> = {}
          const promises = symbols.map(async (symbol) => {
            try {
              const response = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol.ticker}&token=${apiKey}`)
              const data = await response.json()
              if (data && data.c !== 0 && data.c !== null && data.c !== undefined) {
                quotes[symbol.ticker] = data
              }
            } catch (err) {
              console.error(`Finnhub API fetch error for ${symbol.ticker}:`, err)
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

              const updated = await payload.update({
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
              updatedSymbols.push(updated)
            } else {
              // Fallback to local walk if Finnhub failed for this symbol
              const updated = await runLocalWalkForSymbol(payload, symbol, todayStr)
              updatedSymbols.push(updated)
            }
          }
        } else {
          // Twelve Data API
          const tickersCsv = symbols.map((s) => s.ticker).join(',')
          const response = await fetch(`https://api.twelvedata.com/quote?symbol=${tickersCsv}&apikey=${apiKey}`)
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

                const priceHistory = generateSmoothedHistory(lastPrice, 30)

                const updated = await payload.update({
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
                updatedSymbols.push(updated)
              } else {
                const updated = await runLocalWalkForSymbol(payload, symbol, todayStr)
                updatedSymbols.push(updated)
              }
            }
          } else {
            throw new Error(apiData.message || 'Twelve Data returned an error status')
          }
        }
      } catch (apiError) {
        console.warn('Live API sync failed, falling back to local random walk:', apiError)
        for (const symbol of symbols) {
          const updated = await runLocalWalkForSymbol(payload, symbol, todayStr)
          updatedSymbols.push(updated)
        }
      }
    } else {
      // Run local simulated walk for smooth real-time ticks
      for (const symbol of symbols) {
        const updated = await runLocalWalkForSymbol(payload, symbol, todayStr)
        updatedSymbols.push(updated)
      }
    }

    return NextResponse.json({
      success: true,
      symbols: updatedSymbols,
      syncedFromApi: shouldSyncFromApi,
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error('Error in live-prices API:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

async function runLocalWalkForSymbol(payload: any, symbol: any, todayStr: string) {
  // Minor random walk fluctuation (+/- 0.15%)
  const driftPercent = (Math.random() - 0.485) * 0.003
  const lastPrice = parseFloat(Math.max(1.0, symbol.lastPrice * (1 + driftPercent)).toFixed(2))

  const previousClose = symbol.previousClose
  const changeAbsolute = parseFloat((lastPrice - previousClose).toFixed(2))
  const changePercent = parseFloat(((changeAbsolute / previousClose) * 100).toFixed(2))
  
  const dayHigh = parseFloat(Math.max(symbol.dayHigh || lastPrice, lastPrice).toFixed(2))
  const dayLow = parseFloat(Math.min(symbol.dayLow || lastPrice, lastPrice).toFixed(2))
  
  // Volume updates
  const volumeAddition = Math.floor(Math.random() * 200) + 10
  const volume = (symbol.volume || 0) + volumeAddition

  let priceHistory = Array.isArray(symbol.priceHistory) ? [...symbol.priceHistory] : []
  priceHistory = priceHistory.filter((h: any) => h.date !== todayStr)
  priceHistory.push({ date: todayStr, price: lastPrice })
  
  if (priceHistory.length > 30) {
    priceHistory.shift()
  }

  return await payload.update({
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
