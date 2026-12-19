import Image from "next/image";
import {Bookmark} from "../lib/bookmarks";

export default function Bookmarks({ bookmarks }: {bookmarks: Bookmark[]}) {
    return (
        <ul className="list-none mt-2">
            {bookmarks.map(bookmark => (
                <li key={bookmark.id} className="truncate leading-loose flex">
                    <a className="no-underline hover:underline" href={bookmark.url}>
                        {bookmark.icon && <Image alt="bookmark icon" src={bookmark.icon} width={12} height={12}/>} {bookmark.title}
                        </a>
                </li>
            ))}
        </ul>
    )
}
