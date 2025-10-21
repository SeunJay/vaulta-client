import React, { useMemo, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import { useTheme } from "@/context/ThemeContext";
import MobileTabSelect from "@/components/form/MobileTabSelect";
import CheckIcon from "@/components/svg_components/CheckIcon";
import CompanyInfo from "./company-info/CompanyInfo";
import TransactionProfile from "./transaction-profile/TransactionProfile";
import EntityAddress from "./entity-address/EntityAddress";
import ContactPersonInfo from "./contact-person-info/ContactPersonInfo";
import useFetchKybProgress from "@/components/welcome/useFetchKybProgress";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import {
    getBusinessInfoActiveTab,
    updateBusinessInfoActiveTab,
} from "@/redux/kyb/kybSlice";

interface Props {
    updateActiveTab: (tab: string) => void;
}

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
        key: "company-info",
        label: "Company Information",
        component: CompanyInfo,
    },
    {
        key: "transaction-info",
        label: "Transaction Information",
        component: TransactionProfile,
    },
    {
        key: "entity-address",
        label: "Entity Address",
        component: EntityAddress,
    },
    {
        key: "contact-info",
        label: "Contact Information",
        component: ContactPersonInfo,
    },
];

const BusinessInfo = ({ updateActiveTab }: Props) => {
    const activeTab = useAppSelector(getBusinessInfoActiveTab);
    const { theme } = useTheme();

    const dispatch = useAppDispatch();

    const { businessInfo, businessInfoProgress } = useFetchKybProgress();

    const handleActiveTabChange = (tab: string) => {
        dispatch(updateBusinessInfoActiveTab(tab));
    };

    const tabStatus: Record<string, string> = useMemo(
        () => ({
            "company-info":
                businessInfo?.data?.kyb?.business_information
                    ?.company_information?.status || "",
            "transaction-info":
                businessInfo?.data?.kyb?.business_information
                    ?.transaction_profile?.status || "",
            "entity-address":
                businessInfo?.data?.kyb?.business_information?.entity_address
                    ?.status || "",
            "contact-info":
                businessInfo?.data?.kyb?.business_information
                    ?.contact_person_information?.status || "",
        }),
        [businessInfo],
    );

    return (
        <div className="mx-auto h-auto w-full lg:w-[90%] xl:w-full dark:bg-[#0C0E12]">
            <div className="flex w-full flex-col gap-10">
                <section className="flex h-[600px] w-full flex-col gap-[32px]">
                    <div className="flex items-center justify-between">
                        <div className="flex w-full flex-col gap-[8px]">
                            <h2 className="m-0 hidden text-[15px] font-medium text-[#181D27] md:text-[18px] xl:block dark:text-white">
                                Business Information
                            </h2>

                            <MobileTabSelect
                                options={options}
                                onSelect={updateActiveTab}
                                value={"business-info"}
                            />

                            <p className="mt-3 text-[14px] font-normal text-[#535862] md:mt-0">
                                Tell us about your Business
                            </p>
                        </div>

                        <div className="h-[58px] w-[58px] self-start lg:mr-10 2xl:mr-0">
                            <CircularProgressbar
                                value={businessInfoProgress}
                                text={`${businessInfoProgress}%`}
                                strokeWidth={10}
                                className="text-center"
                                styles={buildStyles({
                                    rotation: 0,
                                    strokeLinecap: "round",
                                    textSize: "18px",
                                    pathTransitionDuration: 0.5,
                                    pathColor: "#CA8504",
                                    textColor:
                                        theme === "dark" ? "#fff" : "#181D27",
                                    trailColor: "#d6d6d6",
                                    backgroundColor: "#CA8504",
                                })}
                            />
                        </div>
                    </div>

                    <Tabs
                        value={activeTab}
                        onValueChange={handleActiveTabChange}
                        className="flex w-auto md:mt-0"
                    >
                        {/* no-scrollbar mx-auto mt-[-2px] flex h-auto w-full gap-4 overflow-auto bg-white md:w-full md:gap-2 */}
                        <TabsList className="w-full max-w-[950px] bg-white dark:border-[#45464b] dark:bg-[#0C0E12]">
                            <div className="no-scrollbar mx-auto mt-[-2px] flex h-auto w-full justify-between gap-[12px] overflow-auto bg-white py-5 md:w-full md:gap-[12px] dark:bg-[#0C0E12]">
                                {tabConfig.map(({ key, label }) => (
                                    <TabsTrigger
                                        key={key}
                                        value={key}
                                        className="flex h-[40px] w-fit flex-0 cursor-pointer justify-start gap-[24px] rounded-[0px] px-0 text-left text-[14px] font-normal text-[#717680] !shadow-none data-[state=active]:border-b-2 data-[state=active]:border-b-[#CA8504] data-[state=active]:font-medium data-[state=active]:text-[#A15C07] dark:border-0 dark:!shadow-none dark:data-[state=active]:border-b-[#CA8504] dark:data-[state=active]:text-[#A15C07]"
                                    >
                                        {label}
                                        {tabStatus[key] === "approved" ? (
                                            <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full border border-[#ABEFC6] bg-[#ECFDF3] dark:bg-[#053321]">
                                                <CheckIcon strokeColor="#17B26A" />
                                            </span>
                                        ) : tabStatus[key] === "disputed" ? (
                                            <span className="bg-[#FFFAEB]] flex h-[22px] w-[22px] items-center justify-center rounded-full border border-[#FEDF89]">
                                                <CheckIcon strokeColor="#B54708" />
                                            </span>
                                        ) : tabStatus[key] === "rejected" ? (
                                            <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full border border-[#FECDCA] bg-[#FEF3F2] dark:border-[#912018] dark:bg-[#55160C]">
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

                        {tabConfig.map(({ key, component: Component }) => (
                            <TabsContent
                                key={key}
                                value={key}
                                className="mt-5 flex w-full flex-col gap-6"
                            >
                                <Component />
                            </TabsContent>
                        ))}
                    </Tabs>
                </section>
            </div>
        </div>
    );
};

export default BusinessInfo;
