import React from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

import useCompanyInfoController from "./useCompanyInfoController";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { getKybEditMode, updateKybEditMode } from "@/redux/kyb/kybSlice";
import KybInfoItem from "../../kyb-info/KybInfoItem";
import EditIcon from "@/components/svg_components/EditIcon";
import { capitalizeFirstLetter, formatDateAsText } from "@/lib/utils";
import CompanyInfoForm from "./CompanyInfoForm";

const SkeletonItem = () => (
    <div className="flex w-full items-center justify-between">
        <Skeleton containerClassName="w-[40%] md:w-[30%]" height={14} />

        <Skeleton containerClassName="w-[40%] md:w-[30%]" height={14} />
    </div>
);

const CompanyInfo = () => {
    const { isEditMode } = useAppSelector(getKybEditMode);
    const dispatch = useAppDispatch();

    const {
        submitCompanyInfoValues,
        companyInfoLoading,
        kybStatus,
        approvalStatus,
    } = useCompanyInfoController();

    return (
        <div className="mt-[32px] h-auto w-full xl:max-w-[700px] 2xl:max-w-[900px]">
            <section className="flex w-full flex-col">
                {!isEditMode ? (
                    <>
                        <div className="w-ful flex h-[44px] items-center justify-between bg-[#FAFAFA] px-3 dark:border dark:border-[#fff] dark:bg-[#0C0E12]">
                            <h2 className="flex gap-2 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                                Basic Information
                                {/* <span className="flex h-[24px] w-[24px] items-center justify-center rounded-full border border-[#E9EAEB] text-[12px]">
                                    2
                                </span> */}
                            </h2>
                            {approvalStatus !== "approved" && (
                                <button
                                    className="flex cursor-pointer items-center gap-1.5"
                                    onClick={() => {
                                        dispatch(updateKybEditMode(true));
                                    }}
                                >
                                    <EditIcon />
                                    <span className="text-[14px] font-medium text-[#535862] dark:text-[#fff]">
                                        Edit
                                    </span>
                                </button>
                            )}
                        </div>
                        <div className="mb-5 flex w-full flex-col gap-4 border border-t-0 border-[#E9EAEB] px-3 py-3">
                            {companyInfoLoading ? (
                                Array.from({ length: 8 }).map((_, i) => (
                                    <SkeletonItem key={i} />
                                ))
                            ) : (
                                <>
                                    {" "}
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
                                        isCountry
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
