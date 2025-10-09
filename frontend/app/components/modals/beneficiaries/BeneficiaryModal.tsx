import React from "react";
import CustomBaseModal from "../CustomBaseModal";
import CloseIcon from "@/components/svg_components/CloseIcon";
import BeneficiaryForm from "./_partial/BeneficiaryForm";

interface Props {
    isOpen: boolean;
    isDisabled?: boolean;
    currencyCode: string;
    handleModalVisibility: (status: boolean) => void;
    handleConfirmModalVisibility: (status: boolean) => void;
}

const BeneficiaryModal = ({
    isOpen,
    isDisabled = true,
    currencyCode,
    handleModalVisibility,
    handleConfirmModalVisibility,
}: Props) => {
    return (
        <CustomBaseModal
            isOpen={isOpen}
            onClickAway={() => {}}
            modalClassName="bg-[white] p-[30px] w-full dark:border-[#373A41]"
            modalContentClassName="w-full md:max-w-[480px] pb-[40px] p-[20px] z-[200px] rounded-[15px]"
        >
            <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-semibold text-[#181D27] dark:text-white">
                    Add Beneficiary
                </h2>

                <span
                    className="cursor-pointer"
                    onClick={() => handleModalVisibility(false)}
                >
                    <CloseIcon />
                </span>
            </div>
            <BeneficiaryForm
                currencyCode={currencyCode}
                handleModalVisibility={handleModalVisibility}
                handleConfirmModalVisibility={handleConfirmModalVisibility}
            />
        </CustomBaseModal>
    );
};

export default BeneficiaryModal;
