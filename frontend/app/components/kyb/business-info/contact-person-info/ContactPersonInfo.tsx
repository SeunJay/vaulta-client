import React from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { getKybEditMode, updateKybEditMode } from "@/redux/kyb/kybSlice";
import KybInfoItem from "../../kyb-info/KybInfoItem";
import EditIcon from "@/components/svg_components/EditIcon";
import { capitalizeFirstLetter, formatDateAsText } from "@/lib/utils";
import useContactPersonInfoController from "./useContactPersonInfoController";
import ContactPersonInfoForm from "./ContactPersonInfoForm";

const SkeletonItem = () => (
    <div className="flex w-full items-center justify-between">
        <Skeleton containerClassName="w-[40%] md:w-[30%]" height={14} />

        <Skeleton containerClassName="w-[40%] md:w-[30%]" height={14} />
    </div>
);

const ContactPersonInfo = () => {
    const { isEditMode } = useAppSelector(getKybEditMode);
    const dispatch = useAppDispatch();

    const { contactPersonInfoValues, isFetching, approvalStatus } =
        useContactPersonInfoController();

    return (
        <div className="mt-[0px] h-auto w-full 2xl:max-w-[900px]">
            <section className="flex w-full flex-col">
                {!isEditMode ? (
                    <>
                        <div className="w-ful flex h-[44px] items-center justify-between bg-[#FAFAFA] px-3 dark:border dark:border-[#45464b] dark:bg-[#0C0E12]">
                            <h2 className="flex gap-2 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                                Contact Person Information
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
