import React from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const FormFieldsLoader = () => {
    return (
        <div className="no-scrollbar mt-4 h-[800px] w-full overflow-y-auto px-4 pt-4 pb-7">
            <div className="flex flex-col gap-6">
                <div className="flex flex-col items-center gap-5 lg:flex-row">
                    <div className="flex w-full flex-col gap-[7px]">
                        <Skeleton
                            width={"100%"}
                            className="h-[30px]"
                            containerClassName="w-[15%]"
                        />

                        <Skeleton
                            width={"100%"}
                            className="h-[40px]"
                            containerClassName="w-full"
                        />
                    </div>
                </div>

                <div className="flex flex-col items-center gap-5 lg:flex-row">
                    <div className="flex w-full flex-col gap-[7px]">
                        <Skeleton
                            width={"100%"}
                            className="h-[30px]"
                            containerClassName="w-[15%]"
                        />

                        <Skeleton
                            width={"100%"}
                            className="h-[40px]"
                            containerClassName="w-full"
                        />
                    </div>
                </div>

                <div className="flex flex-col items-center gap-5 lg:flex-row">
                    <div className="flex w-full flex-col gap-[7px]">
                        <Skeleton
                            width={"100%"}
                            className="h-[30px]"
                            containerClassName="w-[15%]"
                        />

                        <Skeleton
                            width={"100%"}
                            className="h-[40px]"
                            containerClassName="w-full"
                        />
                    </div>
                </div>

                <div className="flex flex-col items-center gap-5 lg:flex-row">
                    <div className="flex w-full flex-col gap-[7px]">
                        <Skeleton
                            width={"100%"}
                            className="h-[30px]"
                            containerClassName="w-[15%]"
                        />

                        <Skeleton
                            width={"100%"}
                            className="h-[40px]"
                            containerClassName="w-full"
                        />
                    </div>
                </div>

                <div className="flex flex-col items-center gap-5 lg:flex-row">
                    <div className="flex w-full flex-col gap-[7px]">
                        <Skeleton
                            width={"100%"}
                            className="h-[30px]"
                            containerClassName="w-[15%]"
                        />

                        <Skeleton
                            width={"100%"}
                            className="h-[40px]"
                            containerClassName="w-full"
                        />
                    </div>
                </div>

                <div className="flex flex-col items-center gap-5 lg:flex-row">
                    <div className="flex w-full flex-col gap-[7px]">
                        <Skeleton
                            width={"100%"}
                            className="h-[30px]"
                            containerClassName="w-[15%]"
                        />

                        <Skeleton
                            width={"100%"}
                            className="h-[40px]"
                            containerClassName="w-full"
                        />
                    </div>
                </div>

                <div className="flex flex-col items-center gap-5 lg:flex-row">
                    <div className="flex w-full flex-col gap-[7px]">
                        <Skeleton
                            width={"100%"}
                            className="h-[30px]"
                            containerClassName="w-[15%]"
                        />

                        <Skeleton
                            width={"100%"}
                            className="h-[40px]"
                            containerClassName="w-full"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FormFieldsLoader;
