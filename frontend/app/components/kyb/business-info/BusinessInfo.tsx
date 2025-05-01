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

const percentage = 40;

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
        // component: CompanyInfo,
    },
    {
        key: "transaction-info",
        label: "Transaction Information",
        // component: TransactionProfile,
    },
    {
        key: "entity-address",
        label: "Entity Address",
        // component: EntityAddress,
    },
    {
        key: "contact-info",
        label: "Contact Information",
        // component: ContactPersonInfo,
    },
];

const BusinessInfo = ({ updateActiveTab }: Props) => {
    const [activeTab, setActiveTab] = useState("company-info");
    const { theme } = useTheme();

    const handleActiveTabChange = (tab: string) => {
        setActiveTab(tab);
    };

    const tabStatus: Record<string, string> = useMemo(
        () => ({
            // "company-info":
            //     businessInfo?.kyb?.business_information?.company_information
            //         ?.status || "",
            // "transaction-info":
            //     businessInfo?.kyb?.business_information?.transaction_profile
            //         ?.status || "",
            // "entity-address":
            //     businessInfo?.kyb?.business_information?.entity_address
            //         ?.status || "",
            // "contact-info":
            //     businessInfo?.kyb?.business_information
            //         ?.contact_person_information?.status || "",
            "company-info": "",
            "transaction-info": "",
            "entity-address": "",
            "contact-info": "",
        }),
        [],
    );

    return (
        <div className="mx-auto h-auto w-full lg:w-[90%] xl:w-full dark:bg-[#0C0E12]">
            <div className="flex w-full flex-col gap-10">
                <section className="flex h-[600px] w-full flex-col gap-[32px]">
                    <div className="flex items-center justify-between">
                        <div className="flex w-full flex-col gap-[8px]">
                            <h2 className="m-0 hidden text-[18px] font-medium text-[#181D27] xl:block dark:text-[#fff]">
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
                        <TabsList className="w-full max-w-[950px] bg-white dark:bg-[#0C0E12]">
                            <div className="no-scrollbar mx-auto mt-[-2px] flex h-auto w-full gap-[12px] overflow-auto bg-white py-5 md:w-full md:gap-[12px] dark:bg-[#0C0E12]">
                                {tabConfig.map(({ key, label }) => (
                                    <TabsTrigger
                                        key={key}
                                        value={key}
                                        className="flex h-[40px] w-fit cursor-pointer justify-start gap-[24px] rounded-[0px] px-0 text-left text-[14px] font-normal text-[#717680] !shadow-none data-[state=active]:border-b-2 data-[state=active]:border-b-[#CA8504] data-[state=active]:font-medium data-[state=active]:text-[#A15C07] dark:border-0 dark:!shadow-none dark:data-[state=active]:border-b-[#CA8504] dark:data-[state=active]:text-[#A15C07]"
                                    >
                                        {label}
                                        {tabStatus[key] === "approved" ? (
                                            <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full border border-[#FEEE95] bg-[#FEFBE8]">
                                                <CheckIcon strokeColor="#EAAA08" />
                                            </span>
                                        ) : tabStatus[key] === "disputed" ? (
                                            <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full border border-[#FEDF89] bg-[#FFFAEB]">
                                                <CheckIcon strokeColor="#B54708" />
                                            </span>
                                        ) : tabStatus[key] === "rejected" ? (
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

                        <TabsContent
                            value="company-info"
                            className="text-dark400_light900 mt-0 flex w-full flex-col gap-6"
                        >
                            <CompanyInfo />
                        </TabsContent>
                        <TabsContent
                            value="transaction-info"
                            className="text-dark400_light900 mt-0 flex w-full flex-col gap-6"
                        >
                            <TransactionProfile />
                        </TabsContent>
                        <TabsContent
                            value="entity-address"
                            className="text-dark400_light900 mt-0 flex w-full flex-col gap-6"
                        >
                            <EntityAddress />
                        </TabsContent>
                        <TabsContent
                            value="contact-info"
                            className="text-dark400_light900 mt-0 flex w-full flex-col gap-6"
                        >
                            <ContactPersonInfo />
                        </TabsContent>
                    </Tabs>
                </section>
            </div>
        </div>
    );
};

export default BusinessInfo;
