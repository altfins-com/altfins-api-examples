const assert = require('node:assert/strict');
const { test, afterEach } = require('node:test');
const { AltfinsApiClient } = require('../src/client');

const client = new AltfinsApiClient({ apiKey: 'example' });
const originalFetch = global.fetch;
afterEach(() => { global.fetch = originalFetch; });

function mockApi(result) {
  const calls = [];
  global.fetch = async (url, init) => {
    calls.push({ url: new URL(url), ...init });
    return new Response(JSON.stringify(result));
  };
  return calls;
}

test('snapshot uses GET with CSV symbols, an interval and repeated asset types', async () => {
  const calls = mockApi([]);
  await client.getOhlcSnapshot({
    symbols: ['NVDA', 'FX_EURUSD'], timeInterval: 'DAILY', assetType: ['STOCKS', 'FOREX'],
  });
  const [call] = calls;
  assert.equal(call.url.pathname, '/api/v2/public/ohlcv/snapshot-requests');
  assert.equal(call.method, 'GET');
  assert.equal(call.body, undefined);
  assert.equal(call.url.searchParams.get('symbols'), 'NVDA,FX_EURUSD');
  assert.equal(call.url.searchParams.get('timeInterval'), 'DAILY');
  assert.deepEqual(call.url.searchParams.getAll('assetType'), ['STOCKS', 'FOREX']);
  assert.equal(call.redirect, 'error');
  assert.equal(call.headers['X-API-KEY'], 'example');
});

test('symbol lookup, screener and OHLC history scope the market in the query', async () => {
  const calls = mockApi([]);
  await client.getSymbols('FOREX');
  const filters = { numericFilters: [{ numericFilterType: 'RSI14', lteFilter: 30 }] };
  await client.getScreenerData(filters, { assetType: 'FOREX', size: 5 });
  await client.getOhlcHistory({ symbol: 'FX_EURUSD' }, { assetType: 'FOREX' });
  assert.equal(calls.length, 3);
  for (const { url } of calls) assert.equal(url.searchParams.get('assetType'), 'FOREX');
  assert.equal(calls[1].url.searchParams.get('size'), '5');
  assert.deepEqual(JSON.parse(calls[1].body), filters);
});

test('single and multiple analytics IDs retain formatted, missing and level values', async () => {
  const analytics = [
    { id: 'RSI14', name: 'RSI', value: '0.00', rawValue: '0' },
    { id: 'CD_HAMMER', name: 'Hammer' },
    { id: 'SUPPORT_RESISTANCE', name: 'Levels', supports: [{ slot: 1, price: null, cross: 'NONE' }] },
  ];
  const calls = mockApi({ content: [{ analytics }] });
  for (const analyticsType of ['RSI14', analytics.map(item => item.id)]) {
    const body = { symbol: 'BTC', analyticsType };
    const result = await client.getAnalyticsHistory(body, { assetType: 'CRYPTO' });
    const call = calls.shift();
    assert.equal(call.url.searchParams.get('assetType'), 'CRYPTO');
    assert.deepEqual(JSON.parse(call.body), body);
    assert.deepEqual(result.content[0].analytics, analytics);
  }
  for (const analyticsType of [[], '', Array(21).fill('RSI14')]) {
    await assert.rejects(client.getAnalyticsHistory({ symbol: 'BTC', analyticsType }), /1 to 20/);
  }
  assert.equal(calls.length, 0);
});

test('signalDirection reaches the feed and saved and live prices stay separate', async () => {
  const eventDetails = { kind: 'STANDARD', signalPrice: '1.0001' };
  const calls = mockApi({ content: [{ eventDetails, lastPrice: null }] });
  for (const key of ['direction', 'signalDirection']) {
    const result = await client.getSignalsFeed({ [key]: 'BULLISH' }, { assetType: 'STOCKS' });
    const call = calls.shift();
    assert.equal(call.url.searchParams.get('assetType'), 'STOCKS');
    assert.deepEqual(JSON.parse(call.body), { signalDirection: 'BULLISH' });
    assert.equal(result.content[0].lastPrice, null);
    assert.deepEqual(result.content[0].eventDetails, eventDetails);
  }
});

test('monthly permits support old and current API responses, including zero', async () => {
  mockApi({ monthlyAvailablePermits: 0, monthlyAvailableAiTradeSetupPrompts: 5 });
  assert.equal(await client.getMonthlyAvailablePermits(), 0);
  mockApi(42);
  assert.equal(await client.getMonthlyAvailablePermits(), 42);
});
