import {Modal, ModalBody, ModalHeader} from "flowbite-react";
import React, {useState} from "react";
import {useHasMounted} from "../lib/useHasMounted";
import FeatureOptions from "./featureOptions";
import {IoMdSettings} from "react-icons/io";

export default function Options() {
    const mounted = useHasMounted();
    const [modalOpen, setModalOpen] = useState(false);

    if (!mounted) return null;

    return (
        <div className="flex items-center justify-center m-4">
            <IoMdSettings onClick={() => setModalOpen(!modalOpen)}
                className="hover:cursor-pointer scale-200 hover:scale-175 duration-500 md:mr-4"
            />
            <Modal show={modalOpen} onClose={() => setModalOpen(!modalOpen)}>
                <ModalHeader>
                    Options
                </ModalHeader>
                <ModalBody>
                    <FeatureOptions/>
                </ModalBody>
            </Modal>
        </div>

    )
}