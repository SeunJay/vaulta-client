import { useTheme } from "@/context/ThemeContext";
import React, { useMemo } from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import useFetchKybProgress from "@/components/welcome/useFetchKybProgress";
import MobileTabSelect from "@/components/form/MobileTabSelect";
import CheckIcon from "@/components/svg_components/CheckIcon";
import DirectorInfo from "./director-info/DirectorInfo";
import EntityShares from "./entity-shares/EntityShares";
import BioVerification from "./bio-verification/BioVerification";
import useDirectorInfoController from "./director-info/useDirectorInfoController";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import {
    getDirectorsInfoActiveTab,
    getKybEditMode,
    updateDirectorsInfoActiveTab,
} from "@/redux/kyb/kybSlice";
import useEntitySharesController from "./entity-shares/useEntitySharesController";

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

const tabConfig = [
    {
        key: "director-info",
        label: "Directors Information",
        component: DirectorInfo,
    },
    {
        key: "entity-shares",
        label: "Entity With Shares",
        component: EntityShares,
    },
    {
        key: "bio-verification",
        label: "Biometrics Verification",
        component: BioVerification,
    },
];

interface Props {
    updateActiveTab: (tab: string) => void;
}

const DirectorsInfo = ({ updateActiveTab }: Props) => {
    const activeTab = useAppSelector(getDirectorsInfoActiveTab);
    const { theme } = useTheme();

    const { isDirectorsEditMode } = useAppSelector(getKybEditMode);
    const dispatch = useAppDispatch();

    const { businessInfo, directorsInfoProgress } = useFetchKybProgress();

    const {
        directorInfoValues,
        directors,
        isFetching: directorsLoading,
    } = useDirectorInfoController();

    const {
        entityWithSharesValues,
        entitiesWithShares,
        isFetching: entitiesLoading,
    } = useEntitySharesController();

    const handleActiveTabChange = (tab: string) => {
        dispatch(updateDirectorsInfoActiveTab(tab));
    };

    const tabStatus: Record<string, string> = useMemo(
        () => ({
            "director-info":
                businessInfo?.data?.kyb?.directors_information?.directors_info
                    ?.status || "",
            "entity-shares":
                businessInfo?.data?.kyb?.directors_information
                    ?.entities_with_shares?.status || "",
            "bio-verification":
                businessInfo?.data?.kyb?.directors_information
                    ?.biometric_verification?.status || "",
        }),
        [businessInfo],
    );

    return (
        <div className="mx-auto h-auto w-full lg:w-[90%] xl:w-full dark:bg-[#0C0E12]">
            <div className="flex w-full flex-col gap-10">
                <section className="flex h-auto w-full flex-col gap-[32px]">
                    {!isDirectorsEditMode && (
                        <div className="flex items-center justify-between">
                            <div className="flex w-full flex-col gap-[8px]">
                                <h2 className="m-0 hidden text-[18px] font-medium text-[#181D27] xl:block dark:text-[#fff]">
                                    Directors Information
                                </h2>

                                <MobileTabSelect
                                    options={options}
                                    onSelect={updateActiveTab}
                                    value={"directors-info"}
                                />

                                <p className="mt-3 text-[14px] font-normal text-[#535862] md:mt-0">
                                    Tell us about your Business
                                </p>
                            </div>

                            <div className="h-[58px] w-[58px] self-start lg:mr-10 2xl:mr-0">
                                <CircularProgressbar
                                    value={directorsInfoProgress}
                                    text={`${directorsInfoProgress}%`}
                                    strokeWidth={10}
                                    className="text-center"
                                    styles={buildStyles({
                                        rotation: 0,
                                        strokeLinecap: "round",
                                        textSize: "18px",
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
                    )}

                    <Tabs
                        value={activeTab}
                        onValueChange={handleActiveTabChange}
                        className="flex w-auto md:mt-0"
                    >
                        {!isDirectorsEditMode && (
                            <TabsList className="w-full max-w-[950px] bg-white dark:bg-[#0C0E12]">
                                <div className="no-scrollbar mx-auto mt-[-2px] flex h-auto w-full gap-[12px] overflow-auto bg-white py-5 md:w-full md:gap-[30px] dark:bg-[#0C0E12]">
                                    {tabConfig.map(({ key, label }) => (
                                        <TabsTrigger
                                            key={key}
                                            value={key}
                                            className="flex h-[40px] flex-0 cursor-pointer justify-start gap-[24px] rounded-[0px] px-0 text-left text-[14px] font-normal text-[#717680] !shadow-none data-[state=active]:border-b-2 data-[state=active]:border-b-[#CA8504] data-[state=active]:font-medium data-[state=active]:text-[#A15C07] dark:border-0 dark:!shadow-none dark:data-[state=active]:border-b-[#CA8504] dark:data-[state=active]:text-[#A15C07]"
                                        >
                                            {label}
                                            {tabStatus[key] === "approved" ? (
                                                <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full border border-[#ABEFC6] bg-[#ECFDF3] dark:bg-[#053321]">
                                                    <CheckIcon strokeColor="#17B26A" />
                                                </span>
                                            ) : tabStatus[key] ===
                                              "disputed" ? (
                                                <span className="bg-[#FFFAEB]] flex h-[22px] w-[22px] items-center justify-center rounded-full border border-[#FEDF89]">
                                                    <CheckIcon strokeColor="#B54708" />
                                                </span>
                                            ) : tabStatus[key] ===
                                              "rejected" ? (
                                                <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full border border-[#FECDCA] bg-[#FEF3F2]">
                                                    <CheckIcon strokeColor="#B42318" />
                                                </span>
                                            ) : (
                                                <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full border border-[#E5E5E5]">
                                                    <CheckIcon
                                                        strokeColor={`${theme === "dark" ? "#fff" : "#141414"}`}
                                                    />
                                                </span>
                                            )}
                                        </TabsTrigger>
                                    ))}
                                </div>
                            </TabsList>
                        )}

                        <TabsContent value="director-info">
                            <DirectorInfo
                                directors={
                                    directors.length > 0
                                        ? directorInfoValues.values.directors
                                        : []
                                }
                                businessInfo={businessInfo?.data}
                                isFetching={directorsLoading}
                            />
                        </TabsContent>
                        <TabsContent value="entity-shares">
                            <EntityShares
                                entities={
                                    entitiesWithShares.length > 0
                                        ? entityWithSharesValues.values.entities
                                        : []
                                }
                                isFetching={entitiesLoading}
                            />
                        </TabsContent>
                        <TabsContent value="bio-verification">
                            <BioVerification />
                        </TabsContent>
                    </Tabs>
                </section>
            </div>
        </div>
    );
};

export default DirectorsInfo;
