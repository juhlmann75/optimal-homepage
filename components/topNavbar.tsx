import {Navbar, NavbarBrand, NavbarCollapse, NavbarToggle} from "flowbite-react";
import React from "react";
import ToggleButton from "./toggleButton";
import BookmarksUploadModal from "./bookmarksUploadModal";
import Options from "./options";

export default function TopNavbar() {
    return (
        <Navbar
            fluid={true}
            rounded={true}
        >
            <NavbarBrand href="/">
                <span className="self-center whitespace-nowrap text-xl font-semibold dark:text-white ml-5">
      Optimal Homepage
    </span>
            </NavbarBrand>
            <NavbarToggle/>
            <NavbarCollapse>
                <ToggleButton></ToggleButton>
                <BookmarksUploadModal></BookmarksUploadModal>
                <Options />
            </NavbarCollapse>
        </Navbar>
    )
}