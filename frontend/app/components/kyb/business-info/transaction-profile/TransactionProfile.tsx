import React from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { getKybEditMode, updateKybEditMode } from "@/redux/kyb/kybSlice";
import KybInfoItem from "../../kyb-info/KybInfoItem";
import EditIcon from "@/components/svg_components/EditIcon";
import { capitalizeFirstLetter } from "@/lib/utils";
import useTransactionProfileController from "./useTransactionProfileController";
import TransactionProfileForm from "./TransactionProfileForm";

const SkeletonItem = () => (
    <div className="flex w-full items-center justify-between">
        <Skeleton containerClassName="w-[40%] md:w-[30%]" height={14} />

        <Skeleton containerClassName="w-[40%] md:w-[30%]" height={14} />
    </div>
);

const TransactionProfile = () => {
    const { isEditMode } = useAppSelector(getKybEditMode);
    const dispatch = useAppDispatch();

    const { transactionProfileValues, approvalStatus, isFetching } =
        useTransactionProfileController();

    return (
        <div className="mt-[0px] h-auto w-full 2xl:max-w-[900px]">
            <section className="flex w-full flex-col">
                {!isEditMode ? (
                    <>
                        <div className="w-ful flex h-[44px] items-center justify-between bg-[#FAFAFA] px-3 dark:border dark:border-[#45464b] dark:bg-[#0C0E12]">
                            <h2 className="flex gap-2 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                                Transaction Profile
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
