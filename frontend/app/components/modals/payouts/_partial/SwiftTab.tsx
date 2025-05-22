import React from "react";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { FormikProps } from "formik";
import { IAddBeneficiaryForm } from "./useAddBeneficiaryController";
import AlertCircle from "@/components/svg_components/AlertCircle";
import CloseIcon from "@/components/svg_components/CloseIcon";

interface Props {
    addBeneficiaryFormik: FormikProps<IAddBeneficiaryForm>;
}

const SwiftTab = ({ addBeneficiaryFormik }: Props) => {
    return (
        <div className="mt-2 flex w-full flex-col gap-[20px] md:mt-2.5">
            <div className="flex w-full flex-col gap-[7px]">
                <Label className="mb-[px] text-[13px] text-[#414651]">
                    IBAN/Account number 
                </Label>

                <Input
                    name="accountNumber"
                    value={addBeneficiaryFormik.values.accountNumber}
                    onChange={addBeneficiaryFormik.handleChange}
                    placeholder="Enter account number"
                    type="number"
                    error={
                        addBeneficiaryFormik?.errors?.accountNumber?.length
                            ? addBeneficiaryFormik?.errors?.accountNumber
                                  ?.length > 0
                            : false
                    }
                    hint={addBeneficiaryFormik?.errors?.accountNumber}
                />
            </div>

            <div className="flex w-full flex-col gap-[7px]">
                <Label className="mb-[px] text-[13px] text-[#414651]">
                    SWIFT/BIC Code
                </Label>

                <Input
                    name="bicCode"
                    value={addBeneficiaryFormik.values.bicCode}
                    onChange={addBeneficiaryFormik.handleChange}
                    placeholder="Enter BIC code"
                    type="number"
                    error={
                        addBeneficiaryFormik?.errors?.bicCode?.length
                            ? addBeneficiaryFormik?.errors?.bicCode?.length > 0
                            : false
                    }
                    hint={addBeneficiaryFormik?.errors?.bicCode}
                />
            </div>

            <div className="flex h-[92px] w-full items-center gap-[12px] rounded-[12px] border border-[#D5D7DA] p-[10px] md:p-[16px]">
                <span className="flex h-[35px] w-[35px] items-center justify-center rounded-full md:border md:border-[#CA8504]">
                    <AlertCircle strokeColor="#CA8504" />
                </span>
                <div className="flex gap-1">
                    <p className="m-0 max-w-[330px] text-[11px] leading-[14px] font-normal text-[#535862] md:text-[14px] md:leading-[20px]">
                        SWIFT payout may cost more and take longer to process.
                        For a faster and cheaper option, payout to a local
                        currency. 
                    </p>

                    <CloseIcon />
                </div>
            </div>
        </div>
    );
};

export default SwiftTab;
