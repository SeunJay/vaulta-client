import React, { useMemo, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

import useCompanyInfoController from "./useCompanyInfoController";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { getKybEditMode, updateKybEditMode } from "@/redux/kyb/kybSlice";
import KybInfoItem from "../../kyb-info/KybInfoItem";
import EditIcon from "@/components/svg_components/EditIcon";
import { capitalizeFirstLetter, formatDateAsText } from "@/lib/utils";
import CompanyInfoForm from "./CompanyInfoForm";
import FeedbackModal from "@/components/modals/kyb/FeedbackModal";

const SkeletonItem = () => (
    <div className="flex w-full items-center justify-between">
        <Skeleton className="h-[14px] w-[40%] md:w-[30%]" />

        <Skeleton className="h-[14px] w-[40%] md:w-[30%]" />
    </div>
);

const CompanyInfo = () => {
    const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
    const { isEditMode } = useAppSelector(getKybEditMode);
    const dispatch = useAppDispatch();

    const {
        submitCompanyInfoValues,
        companyInfoLoading,
        approvalStatus,
        history,
        kybStatus,
    } = useCompanyInfoController();

    const handleFeedbackModalVisibility = (status: boolean) =>
        setFeedbackModalOpen(status);

    // xl:max-w-[700px]

    return (
        <div className="mt-[0px] h-auto w-full 2xl:max-w-[900px]">
            <FeedbackModal
                isOpen={feedbackModalOpen}
                comments={history.reason || ""}
                handleModalVisibility={handleFeedbackModalVisibility}
            />
            <section className="flex w-full flex-col">
                {!isEditMode ? (
                    <>
                        <div className="w-ful flex h-[44px] items-center justify-between bg-[#FAFAFA] px-3 dark:border dark:border-[#45464b] dark:bg-[#0C0E12]">
                            <h2 className="flex gap-2 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                                Basic Information
                                {kybStatus === "disputed" ||
                                kybStatus === "rejected" ? (
                                    <span
                                        className={`flex h-[24px] w-[24px] cursor-pointer items-center justify-center rounded-full border ${kybStatus === "disputed" ? "border-[#FEEE95] bg-[#FEFBE8] text-[#EAAA08]" : kybStatus === "rejected" ? "border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]" : ""} text-[12px]`}
                                        onClick={() =>
                                            setFeedbackModalOpen(true)
                                        }
                                    >
                                        1
                                    </span>
                                ) : null}
                            </h2>
                            {approvalStatus !== "approved" && (
                                <button
                                    className="flex cursor-pointer items-center gap-1.5"
                                    onClick={() => {
                                        dispatch(updateKybEditMode(true));
                                    }}
                                >
                                    <EditIcon strokeColor="#A15C07" />
                                    <span className="text-[14px] font-medium text-[#CA8504]">
                                        Edit
                                    </span>
                                </button>
                            )}
                        </div>
                        <div className="mb-5 flex w-full flex-col gap-4 border border-t-0 border-[#E9EAEB] px-3 py-3 dark:border-[#45464b]">
                            {companyInfoLoading ? (
                                Array.from({ length: 8 }).map((_, i) => (
                                    <SkeletonItem key={i} />
                                ))
                            ) : (
                                <>
                                    <KybInfoItem
                                        name="Business Name"
                                        value={
                                            submitCompanyInfoValues.values
                                                ?.company_name
                                                ? capitalizeFirstLetter(
                                                      submitCompanyInfoValues
                                                          .values?.company_name,
                                                  )
                                                : "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Previous Business Name"
                                        value={
                                            submitCompanyInfoValues.values
                                                ?.previous_company_name || "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Registry Type"
                                        value={
                                            submitCompanyInfoValues.values
                                                ?.registration_type
                                                ? capitalizeFirstLetter(
                                                      submitCompanyInfoValues
                                                          .values
                                                          ?.registration_type,
                                                  )
                                                : "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Is Entity Regulated"
                                        value={"-"}
                                    />
                                    <KybInfoItem
                                        name="Regulatory Body"
                                        value={
                                            submitCompanyInfoValues.values
                                                ?.regulatory_body || "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Incorporation No"
                                        value={
                                            submitCompanyInfoValues.values
                                                ?.incorporation_number || "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Incorporation Date"
                                        value={
                                            submitCompanyInfoValues.values
                                                ?.incorporation_date
                                                ? formatDateAsText(
                                                      submitCompanyInfoValues
                                                          .values
                                                          ?.incorporation_date,
                                                  )
                                                : "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Country of Incorporation"
                                        value={
                                            submitCompanyInfoValues.values
                                                ?.country_of_incorporation
                                                ? submitCompanyInfoValues.values
                                                      ?.country_of_incorporation
                                                : "-"
                                        }
                                        isCountry={
                                            submitCompanyInfoValues.values
                                                ?.country_of_incorporation !==
                                            ""
                                        }
                                    />
                                    <KybInfoItem
                                        name="Client’s Countries"
                                        value={
                                            submitCompanyInfoValues.values
                                                ?.client_countries
                                                ? submitCompanyInfoValues.values
                                                      ?.client_countries
                                                : "-"
                                        }
                                        isCountry
                                    />
                                    <KybInfoItem
                                        name="Tax Number"
                                        value={
                                            submitCompanyInfoValues.values
                                                ?.tax_number || "-"
                                        }
                                    />
                                </>
                            )}
                        </div>
                    </>
                ) : (
                    <CompanyInfoForm />
                )}
            </section>
        </div>
    );
};

export default CompanyInfo;
