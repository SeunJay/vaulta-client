import React, { useEffect, useMemo } from "react";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { FormikProps } from "formik";
import { IAddBeneficiaryForm } from "./validationSchema";
import { useFetchBanksQuery } from "@/apiSlices/banks/banksAPISlice";
import CustomCountryDropdown from "@/components/form/CustomCountryDropdown";
import CustomBankDropdown from "@/components/form/CustomBankDropdown";

interface Props {
    addBeneficiaryFormik: FormikProps<IAddBeneficiaryForm>;
    handlePaymentMethodChange: (method: string) => void;
}

const NGNTab = ({ handlePaymentMethodChange, addBeneficiaryFormik }: Props) => {
    const { data } = useFetchBanksQuery(null);

    const banks = useMemo(() => {
        if (!data) return [];
        return data.banks;
    }, [data]);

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
                    type="text"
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

                {/* CustomBankDropdown */}
                <CustomBankDropdown
                    name="bank_name"
                    options={banks}
                    selected={addBeneficiaryFormik.values.bank_name}
                    handleSelected={addBeneficiaryFormik.setFieldValue}
                    onChange={addBeneficiaryFormik.handleChange}
                    hint={addBeneficiaryFormik?.errors?.bank_name}
                    error={
                        addBeneficiaryFormik?.errors?.bank_name?.length
                            ? addBeneficiaryFormik?.errors?.bank_name?.length >
                              0
                            : false
                    }
                />
            </div>
        </div>
    );
};

export default NGNTab;
