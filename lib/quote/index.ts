export interface DailyQuote {
    text: string;
    author: string;
}

/** Today's Daily Quote, or null if it is unavailable for any reason. */
export async function fetchDailyQuote(): Promise<DailyQuote | null> {
    try {
        const response = await fetch('/api/today');
        if (!response.ok) return null;
        const quote: DailyQuote = await response.json();
        return quote;
    } catch {
        return null;
    }
}
