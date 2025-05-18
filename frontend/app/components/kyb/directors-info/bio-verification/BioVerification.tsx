import { useAppDispatch, useAppSelector } from "@/redux/hook";
import {
    getKybEditMode,
    updateDirectorsInfoKybEditMode,
} from "@/redux/kyb/kybSlice";
import React, { useMemo } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import useBioVerificationController from "./useBioVerificationController";
import KybInfoItem from "../../kyb-info/KybInfoItem";
import EditIcon from "@/components/svg_components/EditIcon";
import { capitalizeFirstLetter } from "@/lib/utils";
import BioVerificationForm from "./BioVerificationForm";

const SkeletonItem = () => (
    <div className="flex w-full items-center justify-between">
        <Skeleton containerClassName="w-[40%] md:w-[30%]" height={14} />

        <Skeleton containerClassName="w-[40%] md:w-[30%]" height={14} />
    </div>
);

const BioVerification = () => {
    const { isDirectorsEditMode } = useAppSelector(getKybEditMode);

    const { isFetching, biometricsInfo } = useBioVerificationController();

    const approvalStatus = useMemo(() => {
        return biometricsInfo?.data.status || "";
    }, [biometricsInfo]);

    const dispatch = useAppDispatch();

    return (
        <div className="mt-[0px] h-auto w-full xl:max-w-[700px] 2xl:max-w-[900px]">
            <section className="flex w-full flex-col">
                {!isDirectorsEditMode ? (
                    <>
                        <div className="w-ful flex h-[44px] items-center justify-between bg-[#FAFAFA] px-3 dark:border dark:border-[#45464b] dark:bg-[#0C0E12]">
                            <h2 className="flex gap-2 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                                Biometrics Verification
                                {/* <span className="flex h-[24px] w-[24px] items-center justify-center rounded-full border border-[#E9EAEB] text-[12px]">
                            2
                        </span> */}
                            </h2>
                            {approvalStatus !== "approved" && (
                                <button
                                    className="flex cursor-pointer items-center gap-1.5"
                                    onClick={() => {
                                        dispatch(
                                            updateDirectorsInfoKybEditMode(
                                                true,
                                            ),
                                        );
                                    }}
                                >
                                    <EditIcon />
                                    <span className="cursor-pointer text-[14px] font-medium text-[#535862] dark:text-[#fff]">
                                        Edit
                                    </span>
                                </button>
                            )}
                        </div>
                        <div className="mb-5 flex w-full flex-col gap-4 border border-t-0 border-[#E9EAEB] dark:border-[#45464b] px-3 py-3">
                            {isFetching ? (
                                Array.from({ length: 8 }).map((_, i) => (
                                    <SkeletonItem key={i} />
                                ))
                            ) : (
                                <>
                                    <KybInfoItem
                                        name="Full Name"
                                        value={
                                            biometricsInfo?.data.name
                                                ? capitalizeFirstLetter(
                                                      biometricsInfo?.data.name,
                                                  )
                                                : "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Email"
                                        value={
                                            biometricsInfo?.data.email || "-"
                                        }
                                    />
                                    <KybInfoItem
                                        name="Verification"
                                        value={
                                            biometricsInfo?.data.status
                                                ? capitalizeFirstLetter(
                                                      biometricsInfo?.data
                                                          .status,
                                                  )
                                                : "-"
                                        }
                                    />
                                </>
                            )}
                        </div>
                    </>
                ) : (
                    <BioVerificationForm />
                )}
            </section>
        </div>
    );
};

export default BioVerification;
