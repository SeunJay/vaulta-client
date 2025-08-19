import React, { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { getKybEditMode, updateKybEditMode } from "@/redux/kyb/kybSlice";
import KybInfoItem from "../../kyb-info/KybInfoItem";
import EditIcon from "@/components/svg_components/EditIcon";
import { capitalizeFirstLetter } from "@/lib/utils";
import useEntityAddressController from "./useEntityAddressController";
import EntityAddressForm from "./EntityAddressForm";
import FeedbackModal from "@/components/modals/kyb/FeedbackModal";

const SkeletonItem = () => (
    <div className="flex w-full items-center justify-between">
        <Skeleton className="h-[14px] w-[40%] md:w-[30%]" />

        <Skeleton className="h-[14px] w-[40%] md:w-[30%]" />
    </div>
);

const EntityAddress = () => {
    const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
    const { isEditMode } = useAppSelector(getKybEditMode);
    const dispatch = useAppDispatch();

    const handleFeedbackModalVisibility = (status: boolean) =>
        setFeedbackModalOpen(status);

    const {
        entityAddressValues,
        isFetching,
        approvalStatus,
        history,
        kybStatus,
    } = useEntityAddressController();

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
                                Entity Address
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
                                        name="Country of Operation"
                                        value={
                                            entityAddressValues?.values
                                                ?.country_of_operation
                                                ? capitalizeFirstLetter(
                                                      entityAddressValues.values
                                                          ?.country_of_operation,
                                                  )
                                                : "-"
                                        }
                                        isCountry={
                                            entityAddressValues?.values
                                                ?.country_of_operation !== ""
                                        }
                                    />
                                    <KybInfoItem
                                        name="Business Address"
                                        value={
                                            entityAddressValues.values
                                                ?.full_business_address
                                                ? entityAddressValues.values
                                                      ?.full_business_address
                                                : "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="City"
                                        value={
                                            entityAddressValues.values?.city
                                                ? capitalizeFirstLetter(
                                                      entityAddressValues.values
                                                          ?.city,
                                                  )
                                                : "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="State"
                                        value={
                                            entityAddressValues.values?.state
                                                ? capitalizeFirstLetter(
                                                      entityAddressValues.values
                                                          ?.state,
                                                  )
                                                : "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Postal Code"
                                        value={
                                            entityAddressValues.values
                                                ?.postal_code || "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Operational Address"
                                        value={
                                            entityAddressValues.values
                                                ?.operational_address
                                                ? entityAddressValues.values
                                                      ?.operational_address
                                                : "-"
                                        }
                                    />
                                </>
                            )}
                        </div>
                    </>
                ) : (
                    <EntityAddressForm />
                )}
            </section>
        </div>
    );
};

export default EntityAddress;
