import React from "react";
import OrangeIcon from "../svg_components/OrangeIcon";
import APISettingsForm from "./API/APISettingsForm";

const APISettings = () => {
    return (
        <main className="mt-[24px] flex flex-col gap-[32px]">
            <div className="flex flex-col gap-1">
                <h1 className="m-0 text-[18px] font-semibold text-[#181D27] dark:text-white">
                    API Keys
                </h1>
                <p className="m-0 text-[14px] text-[#535862]">
                    Upload your API keys
                </p>
            </div>

            <div className="mx-auto flex h-auto w-fit items-start gap-[14px] rounded-[12px] border border-[#EAAA08] bg-[#FFFEF3] p-[16px] md:items-center dark:bg-[#ece6a2]">
                <div className="flex items-center gap-[6px]">
                    <div className="flex h-[22.8px] w-[22.8px] items-center justify-center rounded-[24px] border border-[#e9ca90]">
                        <div className="flex h-[16.8px] w-[16.8px] items-center justify-center rounded-full border-[1.2px] border-[#e4ad45]">
                            <OrangeIcon />
                        </div>
                    </div>
                </div>
                <p className="m-0 text-[14px] text-[#CA8504]">
                    Please do not share client secrets or use it on any
                    client-facing application. It is sensitive and can give
                    unknown actors full access to your account.{" "}
                </p>
            </div>

            <APISettingsForm />
        </main>
    );
};

export default APISettings;
