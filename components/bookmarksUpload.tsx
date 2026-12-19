import React, {ChangeEvent, useId, useState} from "react";
import {importBookmarks} from "../lib/bookmarks";

export default function BookmarksUpload({onImported}: {onImported?: () => void}) {
    const inputId = useId();
    const [error, setError] = useState<string | null>(null);

    const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
        const input = event.target;
        const file = input.files?.[0];
        if (!file) return;
        setError(null);
        try {
            await importBookmarks(await file.text());
            onImported?.();
        } catch {
            setError("That file couldn't be imported. Choose an HTML bookmarks file exported from your browser.");
        } finally {
            // Let the same file be chosen again after a failure.
            input.value = '';
        }
    };

    return (
        <div className="flex justify-center items-center w-full">
            <div className="w-full">
                <label htmlFor={inputId}
                       className="flex flex-col justify-center items-center w-full h-64 bg-gray-50 rounded-lg border-2 border-gray-300 border-dashed cursor-pointer dark:hover:bg-bray-800 dark:bg-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:hover:border-gray-500 dark:hover:bg-gray-600">
                    <div className="flex flex-col justify-center items-center pt-5 pb-6">
                        <svg aria-hidden="true" className="mb-3 w-10 h-10 text-gray-400" fill="none"
                             stroke="currentColor"
                             viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                        </svg>
                        <p className="mb-2 text-sm text-gray-500 dark:text-gray-400"><span
                            className="font-semibold">Click to upload</span> or
                            drag and drop</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">HTML Bookmarks File Exported
                            From
                            Chrome</p>
                    </div>
                    <input id={inputId} type="file" className="hidden" accept={"text/html"} onChange={handleChange} />
                </label>
                {error && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
            </div>
        </div>
    )
}