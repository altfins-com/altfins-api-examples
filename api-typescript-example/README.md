# altFINS API TypeScript Examples

Run examples against the [altFINS Public API v2](https://altfins.com/crypto-market-and-analytical-data-api/documentation/api/public-api) for crypto, stocks and forex. The TypeScript client uses native `fetch` in Node.js 18 or later.

## Installation

From the repository root, install the development dependencies, build the client and run the offline tests.

```bash
cd api-typescript-example
npm ci
npm run build
npm test
```

Set `ALTFINS_API_KEY` through your shell or secret manager for live requests. Run `npm start` and choose example 5 for a mixed-market snapshot or example 8 for three indicators per candle.

## Quick Start

```typescript
import { AltfinsApiClient } from './src';

// Initialize the client with your API key
const client = new AltfinsApiClient({
  apiKey: process.env.ALTFINS_API_KEY ?? '',
});

// Request the latest daily candle for each market
const snapshot = await client.getOhlcSnapshot({
  symbols: ['BTC', 'NVDA', 'FX_EURUSD'],
  timeInterval: 'DAILY',
});

console.log(snapshot);
```

The client sends [snapshots](https://altfins.com/crypto-market-and-analytical-data-api/documentation/api/get-snapshot) as GET requests with comma-separated symbols. Use `FX_EURUSD` for EUR/USD. The live REST API can reject a slash-form pair even when the documentation shows it.

For a ticker shared by a stock and a token, specify the market explicitly. Use `assetType: 'CRYPTO'` for the token. To request several markets, pass an array such as `assetType: ['STOCKS', 'FOREX']`. The client sends each value as an `assetType` query parameter. For paginated requests, pass the market alongside `page` and `size` in the second argument.

## API Endpoints

### 1. Screener Data

Screener filters are arrays. For example, put the RSI limit in `numericFilters` and trend conditions in `signalFilters`.

```typescript
// Get screener data with filters
const screenerData = await client.getScreenerData({
  symbols: ['BTC', 'ETH'],
  timeInterval: 'DAILY',
  displayType: ['PERFORMANCE', 'RSI14', 'SMA50', 'MARKET_CAP'],
  numericFilters: [{ numericFilterType: 'RSI14', lteFilter: 30 }],
  minimumMarketCapValue: 100000000,
}, {
  assetType: 'CRYPTO',
  page: 0,
  size: 20,
});

// Get available value types
const valueTypes = await client.getScreenerValueTypes();
```

### 2. OHLC Data

Snapshots may include an open candle. Historical requests return completed candles, with a maximum page size of 1,000.

```typescript
const history = await client.getOhlcHistory({
  symbol: 'FX_EURUSD',
  timeInterval: 'DAILY',
}, {
  assetType: 'FOREX',
  page: 0,
  size: 10,
  sort: ['time,DESC'],
});
```

### 3. Analytics

Request a single ID such as `'RSI14'` or an array of 1 to 20 IDs. [Analytics history](https://altfins.com/crypto-market-and-analytical-data-api/documentation/api/search-2) returns an `analytics` array on each completed candle, even for one indicator. Use `value` for the formatted label and `rawValue` for a stored decimal string. A missing indicator has only its ID and name. Support and resistance entries carry levels whose prices can be null.

The API charges one credit for each started block of 100 requested values (page size × number of indicators). A page of 5 candles with 3 indicators costs 1 credit. The maximum page size is 1,000.

```typescript
const analyticTypes = await client.getAnalyticTypes(); // { id, name }[]
const analyticsHistory = await client.getAnalyticsHistory({
  symbol: 'NVDA',
  timeInterval: 'DAILY',
  analyticsType: ['RSI14', 'CD_HAMMER', 'SUPPORT_RESISTANCE'],
}, { assetType: 'STOCKS', size: 5 });

for (const candle of analyticsHistory.content) {
  for (const indicator of candle.analytics) {
    if (indicator.candleEnd) {
      console.log(indicator.candleEnd, indicator.supports, indicator.resistances);
    } else {
      console.log(candle.time, indicator.id, indicator.value ?? '-', indicator.rawValue ?? '-');
    }
  }
}
```

### 4. Technical Analysis

Access expert-led trade setups with entry/exit zones.

```typescript
// Get all technical analysis
const analysis = await client.getTechnicalAnalysis({
  page: 0,
  size: 10,
});

// Get analysis for specific symbol
const btcAnalysis = await client.getTechnicalAnalysis({
  symbol: 'BTC',
});
```

### 5. Signals Feed

Use `signalDirection` to filter the [signal feed](https://altfins.com/crypto-market-and-analytical-data-api/documentation/api/get-data). The SDK also accepts the old `direction` option. The saved event price and levels can be absent, especially on older rows. Current market fields can be null or `"-"`.

```typescript
const signals = await client.getSignalsFeed({
  symbols: ['BTC', 'ETH'],
  signalDirection: 'BULLISH',
  signals: [],
}, { assetType: 'CRYPTO', size: 10 });

for (const item of signals.content) {
  console.log(item.symbol, item.eventDetails?.signalPrice ?? '-', item.lastPrice ?? '-');
  console.log(item.eventDetails?.levels ?? []);
}

const signalKeys = await client.getSignalKeys();
```

### 6. News Summary

Access NLP-processed news summaries.

```typescript
// Get recent news
const news = await client.getNewsSummary({
  fromDate: new Date(Date.now() - 86400000).toISOString(),
  toDate: new Date().toISOString(),
}, {
  page: 0,
  size: 10,
});

const first = news.content[0];
if (first) {
  const newsItem = await client.findNewsSummary({
    MessageId: first.messageId,
    SourceId: first.sourceId,
  });
  console.log(newsItem.title);
}
```

### 7. Common Enums

Access reference data and rate limit information.

```typescript
// The unfiltered catalogue can omit forex pairs.
const pairs = await client.getSymbols('FOREX');
for (const pair of pairs) console.log(pair.symbol, pair.name, pair.assetType);

// Get available time intervals
const intervals = await client.getIntervals();

// Check rate limits
const monthlyPermits = await client.getMonthlyAvailablePermits();
const availablePermits = await client.getAvailablePermits();
```

## Type Definitions

Common types used by the examples

| Type | Description |
|------|-------------|
| `TimeInterval` | Time intervals: MINUTES15, HOURLY, HOURS4, HOURS12, DAILY |
| `TrendDirection` | BULLISH or BEARISH |
| `AssetType` | CRYPTO, STOCKS or FOREX |
| `ScreenerDisplayType` | Common screener display types |
| `SignalFilterType` | SHORT_TERM_TREND, MEDIUM_TERM_TREND, LONG_TERM_TREND |
| `PaginatedResponse<T>` | Generic paginated response wrapper |
| `OhlcData` | OHLC candlestick data |
| `AnalyticsDataItem` | Candle with an array of analytics entries |
| `SignalDataItem` | Trading signal data |
| `NewsSummaryItem` | News summary data |

## Authentication

The API uses API Key authentication. Include your key in the `X-API-KEY` header:

```typescript
const client = new AltfinsApiClient({
  apiKey: process.env.ALTFINS_API_KEY ?? '',
});
```

To obtain an API key:
1. Log in to the [altFINS portal](https://altfins.com)
2. Navigate to your profile page
3. Generate an API key

## Rate Limits

The API has rate limits based on your subscription plan. Check your available permits:

```typescript
const permits = await client.getMonthlyAvailablePermits();
console.log(`Monthly permits remaining: ${permits}`);
const quotas = await client.getAllAvailablePermits();
console.log(quotas.monthlyAvailableAiTradeSetupPrompts);
```

## Error Handling

The client throws errors for failed requests:

```typescript
try {
  const data = await client.getOhlcSnapshot({ symbols: ['BTC'] });
} catch (error) {
  if (error instanceof Error) {
    console.error('API Error:', error.message);
  }
}
```

## Project Structure

```
altfins-api-examples/
├── src/
│   ├── types.ts          # TypeScript type definitions
│   ├── client.ts         # API client class
│   ├── api-client.ts     # Shared API client instance
│   ├── examples.ts       # Examples orchestrator
│   ├── examples/         # Modular example files
│   │   ├── screener.ts
│   │   ├── ohlc.ts
│   │   ├── analytics.ts
│   │   ├── technical-analysis.ts
│   │   ├── signals.ts
│   │   ├── news.ts
│   │   └── reference.ts
│   └── index.ts          # Main exports
├── package.json
├── tsconfig.json
└── README.md
```

## API Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v2/public/screener-data/search-requests` | POST | Screen crypto, stocks and forex |
| `/api/v2/public/screener-data/value-types` | GET | Get available value types |
| `/api/v2/public/ohlcv/snapshot-requests` | GET | Get current OHLC data |
| `/api/v2/public/ohlcv/history-requests` | POST | Get historical OHLC data |
| `/api/v2/public/analytics/search-requests` | POST | Get analytics history |
| `/api/v2/public/analytics/types` | GET | Get analytic types |
| `/api/v2/public/technical-analysis/data` | GET | Get technical analysis |
| `/api/v2/public/signals-feed/search-requests` | POST | Get trading signals |
| `/api/v2/public/signals-feed/signal-keys` | GET | Get signal keys |
| `/api/v2/public/news-summary/search-requests` | POST | Get news summaries |
| `/api/v2/public/news-summary/find-summary` | POST | Find specific news |
| `/api/v2/public/symbols` | GET | Get available symbols |
| `/api/v2/public/intervals` | GET | Get time intervals |
| `/api/v2/public/monthly-available-permits` | GET | Get monthly permits |
| `/api/v2/public/available-permits` | GET | Get available permits |
| `/api/v2/public/all-available-permits` | GET | Get all permits info |

## License

MIT License

## Links

- [altFINS Platform](https://altfins.com)
- [API Documentation](https://altfins.com/crypto-market-and-analytical-data-api/documentation/api/public-api)
