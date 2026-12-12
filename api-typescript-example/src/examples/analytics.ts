import { AnalyticsSearchRequest } from '../types';
import { client } from '../api-client';

// ============================================================================
// Example 3: Analytics - Technical Indicators
// ============================================================================

/**
 * Example: Get several indicators per Bitcoin candle
 */
export async function exampleAnalyticsRsi(): Promise<void> {
    console.log('\n=== Example: Analytics History ===\n');

    const toDate = new Date();
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - 14);

    const request: AnalyticsSearchRequest = {
        symbol: 'BTC',
        timeInterval: 'DAILY',
        analyticsType: ['RSI14', 'CD_HAMMER', 'SUPPORT_RESISTANCE'],
        from: fromDate.toISOString(),
        to: toDate.toISOString(),
    };

    try {
        const response = await client.getAnalyticsHistory(request, {
            page: 0,
            size: 14,
        });

        console.log('Bitcoin indicator history:');
        response.content.forEach((item) => {
            const date = new Date(item.time).toLocaleDateString();
            console.log(date);
            for (const indicator of item.analytics) {
                if (indicator.candleEnd) {
                    console.log(indicator.name, indicator.supports, indicator.resistances);
                } else {
                    console.log(indicator.name, indicator.value ?? 'unavailable', indicator.rawValue ?? '');
                }
            }
        });
    } catch (error) {
        console.error('Error:', error);
    }
}

/**
 * Example: Get a single SMA indicator
 */
export async function exampleAnalyticsSma(): Promise<void> {
    console.log('\n=== Example: SMA Analytics ===\n');

    const toDate = new Date();
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - 7);

    // Get SMA50 data
    const request: AnalyticsSearchRequest = {
        symbol: 'ETH',
        timeInterval: 'DAILY',
        analyticsType: 'SMA50',
        from: fromDate.toISOString(),
        to: toDate.toISOString(),
    };

    try {
        const response = await client.getAnalyticsHistory(request);

        console.log('ETH SMA(50) History:');
        response.content.forEach((item) => {
            const date = new Date(item.time).toLocaleDateString();
            console.log(`${date}: SMA50 = ${item.analytics[0]?.value ?? 'unavailable'}`);
        });
    } catch (error) {
        console.error('Error:', error);
    }
}

/**
 * Example: Get all available analytic types
 */
export async function exampleGetAnalyticTypes(): Promise<void> {
    console.log('\n=== Example: Get Analytic Types ===\n');

    try {
        const types = await client.getAnalyticTypes();

        console.log(`Found ${types.length} analytic types:\n`);

        types.slice(0, 10).forEach((type) => {
            console.log(`  ${type.id}: ${type.name}`);
        });
    } catch (error) {
        console.error('Error:', error);
    }
}
