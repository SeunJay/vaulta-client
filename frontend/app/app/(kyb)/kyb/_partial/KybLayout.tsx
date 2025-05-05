"use client";
import React, { useState } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Tabs, TabsContent, TabsList } from "@/components/ui/tabs";
import KybTabItem from "./KybTabItem";
import BusinessInfo from "@/components/kyb/business-info/BusinessInfo";
import DirectorsInfo from "@/components/kyb/directors-info/DirectorsInfo";
import UploadDocuments from "@/components/kyb/upload-documents/UploadDocuments";
import useFetchKybProgress from "@/components/welcome/useFetchKybProgress";
import { getNameInitials } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { getKybActiveTab, updateKybTab } from "@/redux/kyb/kybSlice";

const KybLayout = () => {
    const [activeTab, setActiveTab] = useState(useAppSelector(getKybActiveTab));

    const dispatch = useAppDispatch();

    const updateActiveTab = (tab: string) => {
        setActiveTab(tab);
        dispatch(updateKybTab(tab));
    };

    const { signedOffStatus, businessInfo, isFetching } = useFetchKybProgress();

    return (
        <div className="mx-auto mt-[30px] w-[90%] md:mt-[47px] lg:w-full 2xl:w-[85%] dark:bg-[#0C0E12]">
            <h2 className="text-[13px] font-medium text-[#181D27] md:hidden">
                KYB Verification
            </h2>
            <div className="flex flex-col gap-5.5">
                <section className="flex flex-col gap-10">
                    <Tabs
                        defaultValue="business-info"
                        value={activeTab}
                        onValueChange={setActiveTab}
                        className="mt-7 flex h-auto w-full flex-1 flex-col gap-3 md:mt-0 md:flex-row md:gap-0 xl:justify-around xl:gap-5 2xl:justify-start 2xl:gap-30"
                    >
                        <div className="">
                            <div className="hidden h-[72px] w-full items-center gap-[12px] rounded-[15px] border border-[#E9EAEB] bg-[#FAFAFA] px-4 py-2 md:w-[272px] xl:flex dark:bg-[#0C0E12]">
                                <div className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#E9EAEB] bg-[#F5F5F5]">
                                    {isFetching ? (
                                        <Skeleton
                                            circle
                                            height={40}
                                            width={40}
                                            containerClassName="flex items-center justify-center"
                                        />
                                    ) : (
                                        <span className="text-[15px] font-semibold text-[#717680]">
                                            {getNameInitials(
                                                businessInfo?.data
                                                    .company_name || "",
                                            )}
                                        </span>
                                    )}
                                </div>

                                <div className="gap-0.2 flex flex-1 flex-col">
                                    {isFetching ? (
                                        <>
                                            <Skeleton height={20} width={100} />
                                            <Skeleton height={20} width={100} />
                                        </>
                                    ) : (
                                        <>
                                            <h2 className="m-0 text-[13px] font-medium text-[#181D27] dark:text-[#fff]">
                                                {
                                                    businessInfo?.data
                                                        .company_name
                                                }
                                            </h2>
                                            <h2 className="m-0 text-[13px] font-normal text-[#535862]">
                                                {businessInfo?.data.email}
                                            </h2>
                                        </>
                                    )}
                                </div>
                            </div>

                            <h2 className="mt-[32px] hidden text-[13px] font-medium text-[#181D27] xl:block dark:text-[#fff]">
                                KYB Verification
                            </h2>

                            <TabsList className="mt-3 hidden h-auto w-full flex-col gap-2 bg-[#fff] md:w-[282px] xl:flex dark:bg-[#0C0E12]">
                                <KybTabItem
                                    value="business-info"
                                    activeTab={activeTab}
                                    label="Business Information"
                                    description="Please provide your name and email"
                                    isSignedOff={signedOffStatus.businessInfo}
                                />
                                <KybTabItem
                                    value="directors-info"
                                    activeTab={activeTab}
                                    label="Directors Information"
                                    description="A few details about your company"
                                    isSignedOff={signedOffStatus.directorInfo}
                                />
                                <KybTabItem
                                    value="upload-docs"
                                    activeTab={activeTab}
                                    label="Upload Documents"
                                    description="Start collaborating with your team"
                                    isSignedOff={
                                        signedOffStatus.documentsUpload
                                    }
                                    isLastItem
                                />
                            </TabsList>
                        </div>

                        <TabsContent
                            value="business-info"
                            className="text-dark400_light900 mt-0 flex w-full flex-col gap-6 xl:max-w-[700px] 2xl:max-w-[900px]"
                        >
                            <BusinessInfo updateActiveTab={updateActiveTab} />
                        </TabsContent>
                        <TabsContent
                            value="directors-info"
                            className="text-dark400_light900 mt-0 flex w-full flex-col gap-6 xl:max-w-[700px] 2xl:max-w-[900px]"
                        >
                            <DirectorsInfo updateActiveTab={updateActiveTab} />
                        </TabsContent>
                        <TabsContent
                            value="upload-docs"
                            className="text-dark400_light900 mt-0 flex w-full flex-col gap-6 xl:max-w-[700px] 2xl:max-w-[900px]"
                        >
                            <UploadDocuments
                                updateActiveTab={updateActiveTab}
                            />
                        </TabsContent>
                    </Tabs>
                </section>
            </div>
        </div>
    );
};

export default KybLayout;
