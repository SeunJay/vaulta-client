import React from "react";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { FormikProps } from "formik";
import { IAddBeneficiaryForm } from "./useAddBeneficiaryController";

interface Props {
    addBeneficiaryFormik: FormikProps<IAddBeneficiaryForm>;
}

const NGNTab = ({ addBeneficiaryFormik }: Props) => {
    return (
        <div className="mt-2 flex w-full flex-col gap-[20px] md:mt-2.5">
            <div className="flex w-full flex-col gap-[7px]">
                <Label className="mb-[px] text-[13px] text-[#414651]">
                    Account number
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
                    Bank Name
                </Label>

                <Input
                    name="bankName"
                    value={addBeneficiaryFormik.values.bankName}
                    onChange={addBeneficiaryFormik.handleChange}
                    placeholder="Enter bank name"
                    type="text"
                    error={
                        addBeneficiaryFormik?.errors?.bankName?.length
                            ? addBeneficiaryFormik?.errors?.bankName?.length > 0
                            : false
                    }
                    hint={addBeneficiaryFormik?.errors?.bankName}
                />
            </div>
        </div>
    );
};

export default NGNTab;
