import React from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { getKybEditMode, updateKybEditMode } from "@/redux/kyb/kybSlice";
import KybInfoItem from "../../kyb-info/KybInfoItem";
import EditIcon from "@/components/svg_components/EditIcon";
import { capitalizeFirstLetter } from "@/lib/utils";
import useEntityAddressController from "./useEntityAddressController";
import EntityAddressForm from "./EntityAddressForm";

const SkeletonItem = () => (
    <div className="flex w-full items-center justify-between">
        <Skeleton containerClassName="w-[40%] md:w-[30%]" height={14} />

        <Skeleton containerClassName="w-[40%] md:w-[30%]" height={14} />
    </div>
);

const EntityAddress = () => {
    const { isEditMode } = useAppSelector(getKybEditMode);
    const dispatch = useAppDispatch();

    const { entityAddressValues, isFetching, approvalStatus } =
        useEntityAddressController();

    return (
        <div className="mt-[0px] h-auto w-full 2xl:max-w-[900px]">
            <section className="flex w-full flex-col">
                {!isEditMode ? (
                    <>
                        <div className="w-ful flex h-[44px] items-center justify-between bg-[#FAFAFA] px-3 dark:border dark:border-[#45464b] dark:bg-[#0C0E12]">
                            <h2 className="flex gap-2 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                                Entity Address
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
                                        isCountry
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
