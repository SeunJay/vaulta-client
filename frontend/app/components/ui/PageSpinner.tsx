import React from "react";
import { SyncLoader } from "react-spinners";

const PageSpinner = () => {
    return (
        <div className="flex h-screen w-full items-center justify-center">
            <SyncLoader loading />
        </div>
    );
};

export default PageSpinner;
