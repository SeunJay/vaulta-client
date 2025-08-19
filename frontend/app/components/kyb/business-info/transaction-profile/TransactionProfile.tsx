import React, { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { getKybEditMode, updateKybEditMode } from "@/redux/kyb/kybSlice";
import KybInfoItem from "../../kyb-info/KybInfoItem";
import EditIcon from "@/components/svg_components/EditIcon";
import { capitalizeFirstLetter } from "@/lib/utils";
import useTransactionProfileController from "./useTransactionProfileController";
import TransactionProfileForm from "./TransactionProfileForm";
import FeedbackModal from "@/components/modals/kyb/FeedbackModal";

const SkeletonItem = () => (
    <div className="flex w-full items-center justify-between">
        <Skeleton className="h-[14px] w-[40%] md:w-[30%]" />

        <Skeleton className="h-[14px] w-[40%] md:w-[30%]" />
    </div>
);

const TransactionProfile = () => {
    const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
    const { isEditMode } = useAppSelector(getKybEditMode);
    const dispatch = useAppDispatch();

    const {
        transactionProfileValues,
        approvalStatus,
        isFetching,
        history,
        kybStatus,
    } = useTransactionProfileController();

    const handleFeedbackModalVisibility = (status: boolean) =>
        setFeedbackModalOpen(status);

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
                                Transaction Profile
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
                            {isFetching ? (
                                Array.from({ length: 8 }).map((_, i) => (
                                    <SkeletonItem key={i} />
                                ))
                            ) : (
                                <>
                                    <KybInfoItem
                                        name="Expected Annual Turnover"
                                        value={
                                            transactionProfileValues.values
                                                ?.expected_annual_turnover
                                                ? transactionProfileValues
                                                      .values
                                                      ?.expected_annual_turnover
                                                : "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Expected Monthly Turnover"
                                        value={
                                            transactionProfileValues.values
                                                .expected_monthly_turnover
                                                ? transactionProfileValues
                                                      .values
                                                      .expected_monthly_turnover
                                                : "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Expected Transaction Currencies"
                                        value={
                                            transactionProfileValues.values
                                                ?.expected_transaction_currencies
                                                ? transactionProfileValues
                                                      .values
                                                      ?.expected_transaction_currencies
                                                : "-"
                                        }
                                        isCountry={
                                            transactionProfileValues.values
                                                ?.expected_transaction_currencies
                                                ?.length > 0
                                                ? true
                                                : false
                                        }
                                    />
                                    <KybInfoItem
                                        name="Number of Monthly Transaction"
                                        value={
                                            transactionProfileValues.values
                                                ?.number_of_monthly_transaction
                                                ? transactionProfileValues
                                                      .values
                                                      ?.number_of_monthly_transaction
                                                : "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Purpose of Account"
                                        value={
                                            transactionProfileValues.values
                                                ?.purpose_of_account
                                                ? transactionProfileValues
                                                      .values
                                                      ?.purpose_of_account
                                                : "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Source of Fund"
                                        value={
                                            transactionProfileValues.values
                                                ?.source_of_fund
                                                ? capitalizeFirstLetter(
                                                      transactionProfileValues
                                                          .values
                                                          ?.source_of_fund,
                                                  )
                                                : ""
                                        }
                                    />
                                </>
                            )}
                        </div>
                    </>
                ) : (
                    <TransactionProfileForm />
                )}
            </section>
        </div>
    );
};

export default TransactionProfile;
