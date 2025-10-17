import React, { useEffect, useState } from "react";
import { FormikProps } from "formik";

import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import CustomPhoneInput from "@/components/form/CustomPhoneInput";
import Dropdown from "@/components/form/Dropdown";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { IAddBeneficiaryForm } from "./validationSchema";
import { countryCodeToProvidersMap } from "@/constants/maps";

interface Props {
    addBeneficiaryFormik: FormikProps<IAddBeneficiaryForm>;
    handlePaymentMethodChange: (method: string) => void;
    countryCode?: string;
}

const XAFTabs = ({
    handlePaymentMethodChange,
    addBeneficiaryFormik,
    countryCode,
}: Props) => {
    const [activeTab, setActiveTab] = useState("mobile-money");

    useEffect(() => {
        handlePaymentMethodChange("mobile-money");
    }, []);

    const handleTabChange = (value: string) => {
        setActiveTab(value);
        handlePaymentMethodChange(value);
    };

    return (
        <Tabs
            value={activeTab}
            onValueChange={handleTabChange}
            className="mt-0 gap-0 md:mt-0"
        >
            <TabsList className="mt-[4px] min-h-[40px] w-fit bg-white p-1 md:m-[8px] md:mx-0 md:w-fit">
                <div className="mx-auto flex w-fit gap-[8px] overflow-auto md:w-full">
                    <TabsTrigger
                        value="mobile-money"
                        className="tab flex h-[36px] flex-0 cursor-pointer gap-[10px] border border-[#E9EAEB] bg-[#fafafa] font-normal text-[#717680] data-[state=active]:border-[#EAAA08] data-[state=active]:font-medium data-[state=active]:text-[#414651]"
                    >
                        Mobile Money
                    </TabsTrigger>
                    <TabsTrigger
                        value="bank-account"
                        className="tab flex h-[36px] flex-0 cursor-pointer gap-[10px] border border-[#E9EAEB] bg-[#fafafa] font-normal text-[#717680] data-[state=active]:border-[#EAAA08] data-[state=active]:font-medium data-[state=active]:text-[#414651]"
                    >
                        Bank Account
                    </TabsTrigger>
                </div>
            </TabsList>

            <TabsContent value="mobile-money" className="w-full">
                <div className="mt-2 flex w-full flex-col gap-[20px] md:mt-1">
                    <div className="flex w-full flex-col gap-[7px]">
                        <Label className="mb-[px] text-[13px] text-[#414651]">
                            First Name
                        </Label>

                        <Input
                            name="first_name"
                            value={addBeneficiaryFormik.values.first_name}
                            onChange={addBeneficiaryFormik.handleChange}
                            placeholder="Enter first name"
                            type="text"
                            error={
                                addBeneficiaryFormik?.errors?.first_name?.length
                                    ? addBeneficiaryFormik?.errors?.first_name
                                          ?.length > 0
                                    : false
                            }
                            hint={addBeneficiaryFormik?.errors?.first_name}
                        />
                    </div>

                    <div className="flex w-full flex-col gap-[7px]">
                        <Label className="mb-[px] text-[13px] text-[#414651]">
                            Last Name
                        </Label>

                        <Input
                            name="last_name"
                            value={addBeneficiaryFormik.values.last_name}
                            onChange={addBeneficiaryFormik.handleChange}
                            placeholder="Enter last name"
                            type="text"
                            error={
                                addBeneficiaryFormik?.errors?.last_name?.length
                                    ? addBeneficiaryFormik?.errors?.last_name
                                          ?.length > 0
                                    : false
                            }
                            hint={addBeneficiaryFormik?.errors?.last_name}
                        />
                    </div>

                    <div className="flex w-full flex-col gap-[7px]">
                        <Label className="mb-[px] text-[13px] text-[#414651]">
                            Provider
                        </Label>

                        <Dropdown
                            name="momo_provider"
                            options={
                                countryCodeToProvidersMap[countryCode || "ng"]
                            }
                            selected={addBeneficiaryFormik.values.momo_provider}
                            handleSelected={() => {}}
                            onChange={addBeneficiaryFormik.handleChange}
                            hint={addBeneficiaryFormik?.errors?.momo_provider}
                            error={
                                addBeneficiaryFormik?.errors?.momo_provider
                                    ?.length
                                    ? addBeneficiaryFormik?.errors
                                          ?.momo_provider?.length > 0
                                    : false
                            }
                            showIcon={false}
                        />
                    </div>
                    <div className="flex w-full flex-col gap-[7px]">
                        <Label className="mb-[px] text-[13px] text-[#414651]">
                            Mobile Number
                        </Label>

                        <CustomPhoneInput
                            name="mobile_number"
                            defaultCountry={countryCode}
                            defaultValue={
                                addBeneficiaryFormik.values.mobile_number
                            }
                            onChange={value => {}}
                            handleChange={addBeneficiaryFormik.handleChange}
                            error={
                                addBeneficiaryFormik?.errors?.mobile_number
                                    ?.length
                                    ? addBeneficiaryFormik?.errors
                                          ?.mobile_number?.length > 0
                                    : false
                            }
                            hint={addBeneficiaryFormik?.errors?.mobile_number}
                        />
                    </div>
                </div>
            </TabsContent>

            <TabsContent value="bank-account" className="w-full">
                <div className="mt-2 flex w-full flex-col gap-[20px] md:mt-1">
                    <div className="flex w-full flex-col gap-[7px]">
                        <Label className="mb-[px] text-[13px] text-[#414651]">
                            First Name
                        </Label>

                        <Input
                            name="first_name"
                            value={addBeneficiaryFormik.values.first_name}
                            onChange={addBeneficiaryFormik.handleChange}
                            placeholder="Enter first name"
                            type="text"
                            error={
                                addBeneficiaryFormik?.errors?.first_name?.length
                                    ? addBeneficiaryFormik?.errors?.first_name
                                          ?.length > 0
                                    : false
                            }
                            hint={addBeneficiaryFormik?.errors?.first_name}
                        />
                    </div>

                    <div className="flex w-full flex-col gap-[7px]">
                        <Label className="mb-[px] text-[13px] text-[#414651]">
                            Last Name
                        </Label>

                        <Input
                            name="last_name"
                            value={addBeneficiaryFormik.values.last_name}
                            onChange={addBeneficiaryFormik.handleChange}
                            placeholder="Enter last name"
                            type="text"
                            error={
                                addBeneficiaryFormik?.errors?.last_name?.length
                                    ? addBeneficiaryFormik?.errors?.last_name
                                          ?.length > 0
                                    : false
                            }
                            hint={addBeneficiaryFormik?.errors?.last_name}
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
                                    ? addBeneficiaryFormik?.errors?.bank_name
                                          ?.length > 0
                                    : false
                            }
                            hint={addBeneficiaryFormik?.errors?.bank_name}
                        />
                    </div>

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
                                addBeneficiaryFormik?.errors?.account_number
                                    ?.length
                                    ? addBeneficiaryFormik?.errors
                                          ?.account_number?.length > 0
                                    : false
                            }
                            hint={addBeneficiaryFormik?.errors?.account_number}
                        />
                    </div>
                </div>
            </TabsContent>
        </Tabs>
    );
};

export default XAFTabs;
