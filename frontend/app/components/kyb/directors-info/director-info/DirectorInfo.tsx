import React, { useMemo } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "@/components/ui/button";
import { DefaultDirector } from "./validationSchema";
import { Business } from "@/types/business";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import {
    getActiveDirectorId,
    getKybEditMode,
    updatedActiveDirectorId,
    updateDirectorsInfoKybEditMode,
} from "@/redux/kyb/kybSlice";
import DirectorInfoItem from "../../director-info-item/DirectorInfoItem";
import EditDirector from "./EditDirector";
import useFetchKybProgress from "@/components/welcome/useFetchKybProgress";

const SkeletonItem = () => (
    <div className="flex w-full items-center justify-between">
        <Skeleton
            width={"100%"}
            className="h-[56px]"
            containerClassName="w-full"
        />
    </div>
);

interface Props {
    directors: DefaultDirector[];
    businessInfo: Business | undefined;
    isFetching: boolean;
}

const DirectorInfo = ({ isFetching, directors }: Props) => {
    const clickedDirectorId = useAppSelector(getActiveDirectorId);
    const { isDirectorsEditMode } = useAppSelector(getKybEditMode);

    const { signedOffStatus } = useFetchKybProgress();

    const dispatch = useAppDispatch();

    return (
        <div className="mt-2 h-auto w-full">
            <section className="no-scrollbar flex h-[800px] w-full flex-col gap-5 overflow-y-auto">
                {!isDirectorsEditMode ? (
                    <>
                        {isFetching ? (
                            Array.from({ length: 4 }).map((_, i) => (
                                <SkeletonItem key={i} />
                            ))
                        ) : (
                            <>
                                {directors?.map((director, i) => {
                                    return (
                                        <DirectorInfoItem
                                            key={i}
                                            director={director}
                                        />
                                    );
                                })}
                            </>
                        )}
                        {!signedOffStatus.directorInfo && (
                            <div className="mt-2 flex h-auto items-center justify-between gap-5">
                                <Button
                                    type="button"
                                    className="flex h-[42px] flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] hover:bg-[#EAAA08]"
                                    onClick={() => {
                                        dispatch(updatedActiveDirectorId(""));
                                        dispatch(
                                            updateDirectorsInfoKybEditMode(
                                                true,
                                            ),
                                        );
                                    }}
                                >
                                    Add Director
                                </Button>
                            </div>
                        )}
                    </>
                ) : (
                    <EditDirector
                        title={
                            clickedDirectorId
                                ? `Edit Director’s Information`
                                : `Add Director’s Information`
                        }
                        directorId={clickedDirectorId}
                    />
                )}
            </section>
        </div>
    );
};

export default DirectorInfo;
