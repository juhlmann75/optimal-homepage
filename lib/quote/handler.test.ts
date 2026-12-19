import type { NextApiRequest, NextApiResponse } from 'next';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import handler from './handler';

function fakeResponse() {
    const sent = { status: 0, body: undefined as unknown, headers: {} as Record<string, string> };
    const res = {
        setHeader(name: string, value: string) { sent.headers[name] = value; return res; },
        status(code: number) { sent.status = code; return res; },
        json(body: unknown) { sent.body = body; return res; },
    };
    return { res: res as unknown as NextApiResponse, sent };
}

async function callHandler() {
    const { res, sent } = fakeResponse();
    await handler({} as NextApiRequest, res);
    return sent;
}

const upstreamReturns = (body: unknown, ok = true) =>
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok, json: async () => body }));

beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-19T22:00:00Z'));
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe('Daily Quote route', () => {
    it('returns the quote as { text, author }, cached until UTC midnight', async () => {
        upstreamReturns([{ q: 'Stay hungry.', a: 'Someone', h: '<blockquote>…</blockquote>' }]);

        const sent = await callHandler();

        expect(sent.status).toBe(200);
        expect(sent.body).toEqual({ text: 'Stay hungry.', author: 'Someone' });
        expect(sent.headers['Cache-Control']).toBe('s-maxage=7200, stale-while-revalidate');
        expect(fetch).toHaveBeenCalledWith('https://zenquotes.io/api/today');
    });

    it('never sends a zero max-age right at midnight', async () => {
        vi.setSystemTime(new Date('2026-12-19T23:59:59.900Z'));
        upstreamReturns([{ q: 'Late.', a: 'Owl' }]);

        expect((await callHandler()).headers['Cache-Control']).toBe('s-maxage=1, stale-while-revalidate');
    });

    it('responds 502 uncached when zenquotes errors', async () => {
        upstreamReturns({}, false);

        const sent = await callHandler();

        expect(sent.status).toBe(502);
        expect(sent.headers['Cache-Control']).toBe('no-store');
    });

    it('responds 502 when zenquotes is unreachable', async () => {
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')));

        expect((await callHandler()).status).toBe(502);
    });

    it('responds 502 when the payload is not a quote', async () => {
        upstreamReturns({ unexpected: true });

        expect((await callHandler()).status).toBe(502);
    });
});
