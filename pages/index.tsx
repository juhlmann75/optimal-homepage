import Layout from '../components/layout'
import React, {Fragment, ReactNode} from "react";
import Folders from "../components/folders";
import TopNavbar from "../components/topNavbar";
import CurrentDate from "../components/currentDate";
import Search from "../components/search";
import Quote from "../components/quote";
import {TodoLists} from "../components/todoLists";
import {FeatureKey, useFeatures} from "../lib/features";

/** Every Feature's section, in page order. Missing a Feature here is a compile error. */
const sections: Record<FeatureKey, ReactNode> = {
    dailyQuote: (
        <div className="text-center">
            <Quote/>
        </div>
    ),
    search: <Search/>,
    todoList: <TodoLists/>,
    bookmarks: <Folders/>,
};

export default function Home() {
    const features = useFeatures();

    if (!features) {
        return null;
    }

    const enabled = new Set(features.filter((feature) => feature.enabled).map((feature) => feature.key));
    const pageOrder = Object.keys(sections) as FeatureKey[];

    return (
        <div>
            <TopNavbar></TopNavbar>
            <Layout home>
                <div className="flex items-center justify-center m-4">
                    <CurrentDate></CurrentDate>
                </div>
                {pageOrder.filter((key) => enabled.has(key)).map((key) => (
                    <Fragment key={key}>{sections[key]}</Fragment>
                ))}
            </Layout>
        </div>
    )
}
