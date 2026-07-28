/**
 * Prediction Engine Utility
 * Calculates technical indicators and generates future forecasts based on price history.
 */

export interface ForecastPoint {
  date: string
  price: number
  upper: number
  lower: number
  isForecast: boolean
}

export function calculateLinearRegression(prices: number[]) {
  const n = prices.length
  if (n < 2) return { slope: 0, intercept: prices[0] || 0 }
  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0
  for (let i = 0; i < n; i++) {
    sumX += i
    sumY += prices[i]
    sumXY += i * prices[i]
    sumXX += i * i
  }
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX)
  const intercept = (sumY - slope * sumX) / n
  return { slope, intercept }
}

export function calculateRSI(prices: number[], periods = 14): number {
  if (prices.length < periods + 1) return 50 // Neutral default
  let gains = 0
  let losses = 0
  for (let i = prices.length - periods; i < prices.length; i++) {
    const diff = prices[i] - prices[i - 1]
    if (diff > 0) gains += diff
    else losses -= diff
  }
  const avgGain = gains / periods
  const avgLoss = losses / periods
  if (avgLoss === 0) return 100
  const rs = avgGain / avgLoss
  return 100 - 100 / (1 + rs)
}

export function calculateSMA(prices: number[], period: number): number {
  if (prices.length === 0) return 0
  if (prices.length < period) {
    const sum = prices.reduce((a, b) => a + b, 0)
    return sum / prices.length
  }
  const slice = prices.slice(-period)
  const sum = slice.reduce((a, b) => a + b, 0)
  return sum / period
}

export interface MACDResult {
  macd: number
  signal: number
  histogram: number
  signalName: string
}

export function estimateMACD(prices: number[]): MACDResult {
  const ema12 = calculateSMA(prices, 12)
  const ema26 = calculateSMA(prices, 26)
  const macd = ema12 - ema26
  
  // Approximate signal line (9 SMA of the last MACD differences)
  const historyMacd: number[] = []
  const maxLookback = Math.min(prices.length, 15)
  for (let i = maxLookback; i > 0; i--) {
    const subPrices = prices.slice(0, prices.length - i + 1)
    if (subPrices.length >= 26) {
      const sub12 = calculateSMA(subPrices, 12)
      const sub26 = calculateSMA(subPrices, 26)
      historyMacd.push(sub12 - sub26)
    }
  }
  
  const signal = historyMacd.length > 0 ? calculateSMA(historyMacd, 9) : macd * 0.9
  const histogram = macd - signal
  const signalName = macd > signal ? 'Bullish Crossover' : 'Bearish Crossover'

  return { macd, signal, histogram, signalName }
}

export function generateForecast(prices: number[], days = 5): ForecastPoint[] {
  if (prices.length === 0) return []
  const lastPrice = prices[prices.length - 1]
  const sliceLen = Math.min(prices.length, 15)
  const { slope } = calculateLinearRegression(prices.slice(-sliceLen))
  
  // Calculate historical volatility (daily standard deviation of percentage changes)
  const pctChanges = []
  for (let i = 1; i < prices.length; i++) {
    pctChanges.push((prices[i] - prices[i - 1]) / prices[i - 1])
  }
  const avgChange = pctChanges.reduce((a, b) => a + b, 0) / pctChanges.length || 0
  const variance = pctChanges.reduce((a, b) => a + Math.pow(b - avgChange, 2), 0) / pctChanges.length || 0
  const stdDev = Math.sqrt(variance) || 0.015 // Default to 1.5% daily volatility
  
  const forecast: ForecastPoint[] = []
  const now = new Date()
  
  for (let i = 1; i <= days; i++) {
    const d = new Date()
    d.setDate(now.getDate() + i)
    
    // Project using trend slope
    const trendPrice = lastPrice + slope * i
    const expectedPrice = parseFloat(Math.max(1.0, trendPrice).toFixed(2))
    
    // Square root of time for confidence band widening
    const widthMultiplier = Math.sqrt(i) * stdDev * lastPrice
    const upper = parseFloat(Math.max(expectedPrice, expectedPrice + widthMultiplier).toFixed(2))
    const lower = parseFloat(Math.max(1.0, expectedPrice - widthMultiplier).toFixed(2))
    
    forecast.push({
      date: d.toISOString().split('T')[0],
      price: expectedPrice,
      upper,
      lower,
      isForecast: true,
    })
  }
  
  return forecast
}

export function getSignalConsensus(prices: number[]) {
  if (prices.length < 5) return { signal: 'Neutral', confidence: 50, explanation: 'Insufficient history.' }
  
  const lastPrice = prices[prices.length - 1]
  const rsi = calculateRSI(prices)
  const { slope } = calculateLinearRegression(prices.slice(-10))
  const macdInfo = estimateMACD(prices)
  const sma5 = calculateSMA(prices, 5)
  const sma20 = calculateSMA(prices, 20)
  
  let score = 0 // Ranges from -3 to +3
  const reasons: string[] = []

  // Trend Slope
  if (slope > 0.05) {
    score += 1
    reasons.push('short-term trend is upward')
  } else if (slope < -0.05) {
    score -= 1
    reasons.push('short-term trend is downward')
  }

  // RSI
  if (rsi > 70) {
    score -= 1
    reasons.push('RSI indicates overbought conditions (>70)')
  } else if (rsi < 30) {
    score += 1
    reasons.push('RSI indicates oversold conditions (<30)')
  } else if (rsi > 55) {
    score += 0.5
  } else if (rsi < 45) {
    score -= 0.5
  }

  // MACD
  if (macdInfo.histogram > 0) {
    score += 1
    reasons.push('MACD histogram is positive (bullish momentum)')
  } else {
    score -= 1
    reasons.push('MACD histogram is negative (bearish momentum)')
  }

  // SMA Crossover
  if (lastPrice > sma20) {
    score += 0.5
    if (sma5 > sma20) {
      score += 0.5
      reasons.push('SMA crossover is bullish (5-day SMA is above 20-day SMA)')
    } else {
      reasons.push('price is above the 20-day simple moving average')
    }
  } else {
    score -= 0.5
    if (sma5 < sma20) {
      score -= 0.5
      reasons.push('SMA crossover is bearish (5-day SMA is below 20-day SMA)')
    } else {
      reasons.push('price is below the 20-day simple moving average')
    }
  }

  let signal = 'Hold'
  let confidence = 50

  if (score >= 2) {
    signal = 'Strong Buy'
    confidence = Math.min(95, 75 + score * 5)
  } else if (score >= 0.5) {
    signal = 'Buy'
    confidence = 60 + score * 10
  } else if (score <= -2) {
    signal = 'Strong Sell'
    confidence = Math.min(95, 75 - score * 5)
  } else if (score <= -0.5) {
    signal = 'Sell'
    confidence = 60 - score * 10
  } else {
    signal = 'Hold'
    confidence = 50 + Math.abs(score) * 10
  }

  const roundedConfidence = Math.round(confidence)
  
  let explanation = ''
  if (reasons.length > 0) {
    explanation = `The model projects a ${signal} signal (${roundedConfidence}% confidence) because the ` + 
      reasons.slice(0, 3).join(', and the ') + '.'
  } else {
    explanation = `The technical consensus remains in a consolidation phase, resulting in a neutral Hold signal.`
  }

  return {
    signal,
    confidence: roundedConfidence,
    explanation,
    rsi: Math.round(rsi),
    macdText: macdInfo.signalName,
    smaTrend: lastPrice > sma20 ? 'Above 20-day SMA' : 'Below 20-day SMA'
  }
}
