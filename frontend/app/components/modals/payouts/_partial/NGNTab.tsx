import React, { useEffect } from "react";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { FormikProps } from "formik";
import { IAddBeneficiaryForm } from "./useAddBeneficiaryController";

interface Props {
    addBeneficiaryFormik: FormikProps<IAddBeneficiaryForm>;
    handlePaymentMethodChange: (method: string) => void;
}

const NGNTab = ({ handlePaymentMethodChange, addBeneficiaryFormik }: Props) => {
    useEffect(() => {
        handlePaymentMethodChange("nuban");
    }, []);

    return (
        <div className="mt-2 flex w-full flex-col gap-[20px] md:mt-2.5">
            <div className="flex w-full flex-col gap-[7px]">
                <Label className="mb-[px] text-[13px] text-[#414651]">
                    Account number
                </Label>

                <Input
                    name="account_number"
                    value={addBeneficiaryFormik.values.account_number}
                    onChange={addBeneficiaryFormik.handleChange}
                    placeholder="Enter account number"
                    type="number"
                    error={
                        addBeneficiaryFormik?.errors?.account_number?.length
                            ? addBeneficiaryFormik?.errors?.account_number
                                  ?.length > 0
                            : false
                    }
                    hint={addBeneficiaryFormik?.errors?.account_number}
                />
            </div>

            <div className="flex w-full flex-col gap-[7px]">
                <Label className="mb-[px] text-[13px] text-[#414651]">
                    Bank Name
                </Label>

                <Input
                    name="bank_name"
                    value={addBeneficiaryFormik.values.bank_name}
                    onChange={addBeneficiaryFormik.handleChange}
                    placeholder="Enter bank name"
                    type="text"
                    error={
                        addBeneficiaryFormik?.errors?.bank_name?.length
                            ? addBeneficiaryFormik?.errors?.bank_name?.length >
                              0
                            : false
                    }
                    hint={addBeneficiaryFormik?.errors?.bank_name}
                />
            </div>
        </div>
    );
};

export default NGNTab;
