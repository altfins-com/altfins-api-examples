# altFINS API Examples 

This repository contains a collection of example applications for working with the altFINS Public API v2.

Keep API credentials in the process environment. The [Next.js app](nextjs-app-example/README.md#configuration) reads its key on the server. The [price bot](telegram-price-bot/README.md#configuration) and [signal bot](telegram-signal-bot/README.md#configuration) read their credentials at startup.

## [TypeScript SDK and examples](api-typescript-example/README.md)

Run `npm start` in `api-typescript-example` after installing the dependencies. Choose example 5 to request a daily snapshot of Bitcoin, NVIDIA and EUR/USD, or example 8 to retrieve RSI, Hammer patterns and support and resistance levels in one request. Example 18 lists forex symbols. Run `npm test` to check requests and responses offline.

Use the `assetType` query parameter to distinguish tickers that exist in multiple markets. For example, `assetType=CRYPTO` selects the token when a stock shares its ticker. Use `FX_EURUSD` for the EUR/USD pair in REST requests.

## [MCP examples](mcp-example/README.md)

Discover the available MCP tools in Python, TypeScript or Java. The examples include market filters, OHLCV history, analytics and the signal feed.

# telegram-price-bot application

Telegram bot that monitors Bitcoin (BTC) price using the Altfins API

# telegram-signal-bot application

Telegram bot that monitors newly triggered signals based on selected preferencies (assets, signals) using the Altfins API

## [Next.js app](nextjs-app-example/README.md)

Select Crypto, Stocks or Forex for the screener and bullish signal search. The signal table shows the price saved when the signal appeared alongside the latest price.

## [Postman collection](postman-collection/altFINS%20api%20v2.postman_collection.json)

Import the collection and set `ALTFINS_API_KEY` as a local secret in your active Postman environment. Keep it out of shared values and exports. The OHLC folder contains a multi-market GET snapshot and a POST history request for forex.
