import React from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { DefaultEntity } from "./validationSchema";
import {
    getActiveEntityId,
    getKybEditMode,
    updatedActiveEntityId,
    updateDirectorsInfoKybEditMode,
} from "@/redux/kyb/kybSlice";
import EntitySharesItem from "../../entity-shares-item/EntitySharesItem";
import EditEntityShares from "./EditEntitySharesForm";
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
    entities: DefaultEntity[];
    isFetching: boolean;
}

const EntityShares = ({ entities, isFetching }: Props) => {
    const clickedEntityId = useAppSelector(getActiveEntityId);
    const { isDirectorsEditMode } = useAppSelector(getKybEditMode);

    const { signedOffStatus } = useFetchKybProgress();

    const dispatch = useAppDispatch();

    return (
        <div className="mt-2 h-auto w-full">
            <section className="no-scrollbar flex h-[800px] w-full flex-col gap-5 overflow-y-auto">
                {" "}
                {!isDirectorsEditMode ? (
                    <>
                        {isFetching ? (
                            Array.from({ length: 4 }).map((_, i) => (
                                <SkeletonItem key={i} />
                            ))
                        ) : (
                            <>
                                {entities?.map((entity, i) => {
                                    return (
                                        <EntitySharesItem
                                            key={i}
                                            entity={entity}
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
                                        dispatch(updatedActiveEntityId(""));
                                        dispatch(
                                            updateDirectorsInfoKybEditMode(
                                                true,
                                            ),
                                        );
                                    }}
                                >
                                    Add Entity
                                </Button>
                            </div>
                        )}
                    </>
                ) : (
                    <EditEntityShares
                        title={
                            clickedEntityId
                                ? `Edit Entity With Shares`
                                : `Add Entity With Shares`
                        }
                        entityId={clickedEntityId}
                    />
                )}
            </section>
        </div>
    );
};

export default EntityShares;
