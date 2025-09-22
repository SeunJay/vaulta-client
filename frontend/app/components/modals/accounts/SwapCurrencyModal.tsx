import React from "react";
import CustomBaseModal from "../CustomBaseModal";
import SwapForm from "./SwapForm";

interface Props {
    isOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
    onOtpModalTrigger: () => void;
}

const SwapCurrencyModal = ({
    isOpen,
    handleModalVisibility,
    onOtpModalTrigger,
}: Props) => {
    return (
        <CustomBaseModal
            isOpen={isOpen}
            onClickAway={() => handleModalVisibility(false)}
            modalClassName="bg-[white] p-[20px] w-full dark:border-[#373A41]"
            modalContentClassName="w-full md:max-w-[500px] p-[20px] rounded-[15px]"
        >
            <div className="flex flex-col gap-[16px] dark:border-[#373A41]">
                <div className="flex flex-col gap-[4px]">
                    <h2 className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27] dark:text-[#fff]">
                        Swap Currency
                    </h2>

                    <p className="m-0 text-[14px] leading-[20px] font-normal text-[#535862] dark:text-[#76797f]">
                        Move currency from one account to another.
                    </p>
                </div>
            </div>

            <div className="flex w-full flex-col gap-[12px]">
                <SwapForm
                    handleModalVisibility={handleModalVisibility}
                    onOtpModalTrigger={onOtpModalTrigger}
                />
            </div>
        </CustomBaseModal>
    );
};

export default SwapCurrencyModal;
