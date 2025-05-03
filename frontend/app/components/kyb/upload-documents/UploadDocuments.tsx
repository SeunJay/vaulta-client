import { useFetchBusinessQuery } from "@/apiSlices/business/businessAPISlice";
import { useTheme } from "@/context/ThemeContext";
import React, { useState } from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import KybDocuments from "./KybDocuments";
import EditUploadedDocuments from "./EditUploadedDocuments";

interface Props {
    updateActiveTab: (tab: string) => void;
}

const UploadDocuments = ({}: Props) => {
    const [isEditMode, setIsEditMode] = useState(false);
    const { theme } = useTheme();

    const updateEditMode = (status: boolean) => {
        setIsEditMode(status);
    };
    const { data: businessInfo, isFetching } = useFetchBusinessQuery(null);
    return (
        <div className="mt-[0px] h-auto w-full xl:max-w-[700px] 2xl:max-w-[900px]">
            <section className="flex w-full flex-col gap-10">
                {!isEditMode ? (
                    <>
                        <div className="flex items-center justify-between">
                            <section className="flex h-auto w-full flex-col gap-6">
                                {" "}
                                <div className="flex w-full flex-col gap-[8px]">
                                    <h2 className="m-0 text-[18px] font-medium text-[#181D27]">
                                        Upload Document
                                    </h2>

                                    <p className="m-0 text-[13px] font-normal text-[#535862]">
                                        Tell us about your Business
                                    </p>
                                </div>
                            </section>

                            <div className="h-[58px] w-[58px] self-start lg:mr-10 2xl:mr-0">
                                <CircularProgressbar
                                    value={0}
                                    text={`${0}%`}
                                    strokeWidth={10}
                                    className="text-center"
                                    styles={buildStyles({
                                        rotation: 100,
                                        // Whether to use rounded or flat corners on the ends - can use 'butt' or 'round'
                                        strokeLinecap: "round",

                                        // Text size
                                        textSize: "18px",

                                        // How long animation takes to go from one percentage to another, in seconds
                                        pathTransitionDuration: 0.5,
                                        pathColor: "#CA8504",
                                        textColor:
                                            theme === "dark"
                                                ? "#fff"
                                                : "#181D27",
                                        trailColor: "#d6d6d6",
                                        backgroundColor: "#CA8504",
                                    })}
                                />
                            </div>
                        </div>

                        <div className="w-full">
                            <KybDocuments
                                isEditMode={isEditMode}
                                updateEditMode={updateEditMode}
                            />
                        </div>
                    </>
                ) : (
                    <EditUploadedDocuments updateEditMode={updateEditMode} />
                )}
            </section>
        </div>
    );
};

export default UploadDocuments;
