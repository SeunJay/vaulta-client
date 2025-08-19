import React, { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { getKybEditMode, updateKybEditMode } from "@/redux/kyb/kybSlice";
import KybInfoItem from "../../kyb-info/KybInfoItem";
import EditIcon from "@/components/svg_components/EditIcon";
import { capitalizeFirstLetter, formatDateAsText } from "@/lib/utils";
import useContactPersonInfoController from "./useContactPersonInfoController";
import ContactPersonInfoForm from "./ContactPersonInfoForm";
import FeedbackModal from "@/components/modals/kyb/FeedbackModal";

const SkeletonItem = () => (
    <div className="flex w-full items-center justify-between">
        <Skeleton className="h-[14px] w-[40%] md:w-[30%]" />

        <Skeleton className="h-[14px] w-[40%] md:w-[30%]" />
    </div>
);

const ContactPersonInfo = () => {
    const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
    const { isEditMode } = useAppSelector(getKybEditMode);
    const dispatch = useAppDispatch();

    const handleFeedbackModalVisibility = (status: boolean) =>
        setFeedbackModalOpen(status);

    const {
        contactPersonInfoValues,
        isFetching,
        approvalStatus,
        history,
        kybStatus,
    } = useContactPersonInfoController();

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
                                Contact Person Information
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
                                        name="First Name"
                                        value={
                                            contactPersonInfoValues.values
                                                ?.first_name
                                                ? capitalizeFirstLetter(
                                                      contactPersonInfoValues
                                                          .values?.first_name,
                                                  )
                                                : "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Last Name"
                                        value={
                                            contactPersonInfoValues.values
                                                ?.last_name
                                                ? capitalizeFirstLetter(
                                                      contactPersonInfoValues
                                                          .values?.last_name,
                                                  )
                                                : "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Email"
                                        value={
                                            contactPersonInfoValues.values
                                                ?.email || "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Gender"
                                        value={
                                            contactPersonInfoValues.values
                                                ?.gender
                                                ? capitalizeFirstLetter(
                                                      contactPersonInfoValues
                                                          .values?.gender,
                                                  )
                                                : "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Phone Number"
                                        value={
                                            contactPersonInfoValues.values
                                                ?.phone_number || "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Date of Birth"
                                        value={
                                            contactPersonInfoValues.values
                                                ?.date_of_birth
                                                ? formatDateAsText(
                                                      contactPersonInfoValues
                                                          .values
                                                          ?.date_of_birth,
                                                  )
                                                : "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Government-Issued ID Number"
                                        value={
                                            contactPersonInfoValues.values
                                                ?.government_issued_id_number ||
                                            "-"
                                        }
                                    />
                                </>
                            )}
                        </div>
                    </>
                ) : (
                    <ContactPersonInfoForm />
                )}
            </section>
        </div>
    );
};

export default ContactPersonInfo;
