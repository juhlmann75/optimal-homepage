import '../styles/globals.css'
import type { AppProps } from 'next/app'
import {ThemeProvider} from "next-themes";
import {Analytics} from "@vercel/analytics/react";
import {ThemeInit} from "../.flowbite-react/init";

function app({Component, pageProps}: AppProps) {
    return (
        <>
            <ThemeInit/>
            <ThemeProvider attribute="class">
                <Component {...pageProps} />
                <Analytics />
            </ThemeProvider>
        </>
    )
}

export default app
