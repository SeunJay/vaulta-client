import { useTheme } from "@/context/ThemeContext";
import React, { useState } from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import KybDocuments from "./KybDocuments";
import EditUploadedDocuments from "./EditUploadedDocuments";
import MobileTabSelect from "@/components/form/MobileTabSelect";
import useFetchKybProgress from "@/components/welcome/useFetchKybProgress";

const options = [
    {
        value: "business-info",
        label: "Business Information",
    },
    {
        value: "directors-info",
        label: "Directors Information",
    },
    {
        value: "upload-docs",
        label: "Upload Documents",
    },
];

interface Props {
    updateActiveTab: (tab: string) => void;
}

const UploadDocuments = ({ updateActiveTab }: Props) => {
    const [isEditMode, setIsEditMode] = useState(false);
    const { theme } = useTheme();

    const { uploadedDocsProgress } = useFetchKybProgress();

    const updateEditMode = (status: boolean) => {
        setIsEditMode(status);
    };

    return (
        <div className="mt-[0px] h-auto w-full xl:max-w-[700px] 2xl:max-w-[900px] dark:bg-[#0C0E12]">
            <section className="flex w-full flex-col gap-10">
                {!isEditMode ? (
                    <>
                        <div className="mx-auto flex w-full items-center justify-between lg:w-[90%] xl:w-full">
                            <section className="flex h-auto w-full flex-col gap-6">
                                {" "}
                                <div className="flex w-full flex-col gap-[8px]">
                                    <h2 className="m-0 hidden text-[18px] font-medium text-[#181D27] xl:block dark:text-[#fff]">
                                        Upload Document
                                    </h2>

                                    <MobileTabSelect
                                        options={options}
                                        onSelect={updateActiveTab}
                                        value={"upload-docs"}
                                    />

                                    <p className="mt-3 text-[14px] font-normal text-[#535862] md:mt-0">
                                        Tell us about your Business
                                    </p>
                                </div>
                            </section>

                            <div className="h-[58px] w-[58px] self-start lg:mr-0 2xl:mr-0">
                                <CircularProgressbar
                                    value={uploadedDocsProgress}
                                    text={`${uploadedDocsProgress}%`}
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
