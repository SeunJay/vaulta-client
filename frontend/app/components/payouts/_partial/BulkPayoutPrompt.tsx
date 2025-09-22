import OrangeIcon from "@/components/svg_components/OrangeIcon";
import { downloadFile } from "@/lib/utils";
import React from "react";

const BulkPayoutPrompt = () => {
    return (
        <div className="flex w-full gap-[10px] rounded-[12px] border border-[#E9EAEB] p-[16px] md:gap-[10px]">
            <div className="flex h-[22.8px] w-[22.8px] items-center justify-center rounded-[24px] border border-[#e9ca90]">
                <div className="flex h-[16.8px] w-[16.8px] items-center justify-center rounded-full border-[1.2px] border-[#e4ad45]">
                    <OrangeIcon />
                </div>
            </div>

            <div className="flex w-auto flex-col gap-[4px]">
                <h2 className="m-0 text-[12px] font-semibold text-[#535862]">
                    To perform the bulk payout,
                </h2>

                <div className="flex w-full flex-col gap-3 text-[12px] text-[#535862]">
                    <div className="flex flex-col gap-0.5">
                        <span className="">
                            1. Click to{" "}
                            <button
                                onClick={() =>
                                    downloadFile(
                                        "https://vaulta-public.s3.us-east-1.amazonaws.com/documents/nuban-transfers-template.xlsx",
                                    )
                                }
                                className="mr-1 cursor-pointer text-[#A15C07]"
                            >
                                Download
                            </button>
                            the template for the beneficiary information.
                        </span>
                        <span>
                            2. Save and upload the filled sheet. Ensure the
                            document does not exceed 200 rows.
                        </span>
                    </div>

                    <p>
                        Bulk uploads may take a little longer to process
                        depending on the number of transactions.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default BulkPayoutPrompt;
