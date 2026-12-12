# altFINS API example app

Use this Next.js app to screen crypto, stocks and forex pairs and review bullish signals. The server sends the selected market to altFINS as the `assetType` query parameter.

## Search by market

1. Choose **Crypto**, **Stocks** or **Forex** above the screener presets. Changing markets clears the results and sets an example symbol.
2. Run a preset such as **Strong UpTrend** or **Perfect Dragonfly**. Only crypto presets apply the coin type and minimum market cap filters. Forex results show highs and lows in place of market cap.
3. Use **Search Signals** for a symbol such as `BTC`, `NVDA` or `EUR/USD`. The app sends `FX_EURUSD` for that pair. Clear the symbol to search the selected market. Pagination keeps the same filters.

The signal search uses `signalDirection: "BULLISH"` over the past three days. Plans with delayed access exclude the latest 24 hours. **Signal price** and any matching support or resistance levels come from the saved event. **Current price** and **Daily change** show values at request time. A dash indicates missing data.

## Getting Started

Follow these steps to run the application locally.

### Prerequisites

- Node.js 20.9 or higher
- `npm` or `yarn`

### Installation

From the repository root, run

```bash
cd nextjs-app-example
npm ci
```

### Configuration

From `nextjs-app-example`, copy the template and set `ALTFINS_API_KEY` in the ignored local file, or inject it into the server process through your secret manager.

```bash
cp .env.example .env.local
```

Existing installations should rename `NEXT_PUBLIC_API_KEY` to `ALTFINS_API_KEY`, then rebuild and restart. Rotate the old key if it appeared in a commit, a browser build or request logs.

The example binds to loopback. Its API route uses the operator’s quota. Protect both the UI and `/api/altfins` with authentication before hosting it for other people.

### Running the Application

1. Start the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

2. Open [http://localhost:3000](http://localhost:3000) with your browser to see the application.

## Project Structure

- `app/`: Next.js app directory containing pages and API routes.
- [API route](app/api/altfins/route.ts) and [server service](lib/services/altfins.ts) for authenticated requests.
- `lib/components/`: Reusable UI components.
- `lib/hooks/`: Custom React hooks for data fetching.
