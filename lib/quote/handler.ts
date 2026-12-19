import type { NextApiRequest, NextApiResponse } from 'next';
import type { DailyQuote } from './index';

const ZENQUOTES_TODAY = 'https://zenquotes.io/api/today';

/** zenquotes returns `[{ q: text, a: author, h: html }]`. */
function toDailyQuote(payload: unknown): DailyQuote | null {
    const first = Array.isArray(payload) ? payload[0] : undefined;
    if (typeof first?.q !== 'string' || typeof first?.a !== 'string' || !first.q.trim()) {
        return null;
    }
    return { text: first.q, author: first.a };
}

function secondsUntilUtcMidnight(now: Date): number {
    const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
    return Math.max(1, Math.floor((midnight - now.getTime()) / 1000));
}

/**
 * Serves today's Daily Quote as `{ text, author }`, cached on the CDN until UTC midnight
 * so zenquotes is called about once a day. Responds 502 when zenquotes fails.
 */
export default async function handler(_req: NextApiRequest, res: NextApiResponse) {
    let quote: DailyQuote | null = null;
    try {
        const upstream = await fetch(ZENQUOTES_TODAY);
        if (upstream.ok) {
            quote = toDailyQuote(await upstream.json());
        }
    } catch {
        quote = null;
    }

    if (!quote) {
        res.setHeader('Cache-Control', 'no-store');
        res.status(502).json({ error: 'Daily Quote unavailable' });
        return;
    }

    res.setHeader('Cache-Control', `s-maxage=${secondsUntilUtcMidnight(new Date())}, stale-while-revalidate`);
    res.status(200).json(quote);
}
