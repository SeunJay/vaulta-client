import React, { useState } from "react";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FormikProps } from "formik";
import { IAddBeneficiaryForm } from "./useAddBeneficiaryController";

interface Props {
    addBeneficiaryFormik: FormikProps<IAddBeneficiaryForm>;
}

const ACHSwiftTabs = ({ addBeneficiaryFormik }: Props) => {
    const [activeTab, setActiveTab] = useState("ach");

    return (
        <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="mt-0 gap-0 md:mt-0"
        >
            <TabsList className="mt-[4px] min-h-[40px] w-fit p-1 md:m-[8px] md:mx-0 md:w-fit">
                <div className="mx-auto flex w-fit gap-[5px] overflow-auto md:w-full">
                    <TabsTrigger
                        value="ach"
                        className="tab flex h-[36px] flex-0 cursor-pointer gap-[10px] font-normal text-[#717680] data-[state=active]:font-medium data-[state=active]:text-[#414651]"
                    >
                        ACH
                    </TabsTrigger>
                    <TabsTrigger
                        value="swift"
                        className="tab flex h-[36px] flex-0 cursor-pointer gap-[10px] font-normal text-[#717680] data-[state=active]:font-medium data-[state=active]:text-[#414651]"
                    >
                        SWIFT
                    </TabsTrigger>
                </div>
            </TabsList>
            <TabsContent value="ach" className="w-full">
                <div className="mt-2 flex w-full flex-col gap-[20px] md:mt-1">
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
                                addBeneficiaryFormik?.errors?.accountNumber
                                    ?.length
                                    ? addBeneficiaryFormik?.errors
                                          ?.accountNumber?.length > 0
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
                                    ? addBeneficiaryFormik?.errors?.bicCode
                                          ?.length > 0
                                    : false
                            }
                            hint={addBeneficiaryFormik?.errors?.bicCode}
                        />
                    </div>
                </div>
            </TabsContent>
            <TabsContent value="swift" className="w-full">
                <div className="mt-2 flex w-full flex-col gap-[20px] md:mt-1">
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
                                addBeneficiaryFormik?.errors?.accountNumber
                                    ?.length
                                    ? addBeneficiaryFormik?.errors
                                          ?.accountNumber?.length > 0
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
                                    ? addBeneficiaryFormik?.errors?.bicCode
                                          ?.length > 0
                                    : false
                            }
                            hint={addBeneficiaryFormik?.errors?.bicCode}
                        />
                    </div>
                </div>
            </TabsContent>
        </Tabs>
    );
};

export default ACHSwiftTabs;
