import {useEffect, useState} from "react";
import {Spinner} from "flowbite-react";
import {DailyQuote, fetchDailyQuote} from "../lib/quote";

export default function Quote() {
    const [quote, setQuote] = useState<DailyQuote | null | 'loading'>('loading')

    useEffect(() => {
        let active = true;
        fetchDailyQuote().then((result) => {
            if (active) setQuote(result);
        });
        return () => {
            active = false;
        };
    }, [])

    if (quote === 'loading') {
        return (
            <div className="md:h-20 sm:h-32 my-8" >
                <Spinner size="xl" aria-label="loading daily quote" />
            </div>
        )
    }
    if (!quote) return null;
    return (
        <div className="md:h-20 sm:h-32 my-8">
            <blockquote>
                <p className="text-center text-3xl subpixel-antialiased">&ldquo;{quote.text}&rdquo;</p>
            </blockquote>
            <figcaption className="flex items-center justify-center my-3 space-x-3">
                <div className="pr-3 font-medium text-gray-900 dark:text-white">- {quote.author}</div>
            </figcaption>
        </div>
    )
}
