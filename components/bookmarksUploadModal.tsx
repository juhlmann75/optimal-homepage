import React, {useState} from "react";
import {useHasMounted} from "../lib/useHasMounted";
import {Button, Modal, ModalBody, ModalHeader} from "flowbite-react";
import BookmarksUpload from "./bookmarksUpload";

export default function BookmarksUploadModal() {
    const mounted = useHasMounted();
    const [modalOpen, setModalOpen] = useState(false);

    if (!mounted) return null;

    return (
        <div className="flex items-center justify-center m-4">
            <Button onClick={() => setModalOpen(!modalOpen)}>
                Import New Bookmarks File
            </Button>
            <Modal show={modalOpen} onClose={() => setModalOpen(!modalOpen)}>
                <ModalHeader>
                    Import New Bookmarks File
                </ModalHeader>
                <ModalBody>
                    <BookmarksUpload onImported={() => setModalOpen(false)}></BookmarksUpload>
                </ModalBody>
            </Modal>
        </div>
    )
}