import Bookmarks from "./bookmarks";
import BookmarksUpload from "./bookmarksUpload";
import {useBookmarkLibrary} from "../lib/bookmarks";

export default function Folders() {
    const folders = useBookmarkLibrary();

    if (!folders || folders.length == 0) {
        return (
            <div className="box-content md:mx-auto p-4">
                <BookmarksUpload></BookmarksUpload>
            </div>
        )
    }

    return (
        <div className="flex flex-wrap justify-center">
            {folders.map(folder => (
                <div className="border-solid border-2 border-sky-500 rounded p-2 m-3 w-80" key={folder.id}>
                    <h3 className="text-2xl font-bold mb-2">{folder.name}</h3>
                    <hr/>
                    <Bookmarks bookmarks={folder.bookmarks}></Bookmarks>
                </div>
            ))}
        </div>
    )
}
