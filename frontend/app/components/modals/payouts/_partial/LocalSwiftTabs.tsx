import React, { useState } from "react";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FormikProps } from "formik";
import { IAddBeneficiaryForm } from "./useAddBeneficiaryController";
import AlertCircle from "@/components/svg_components/AlertCircle";
import CloseIcon from "@/components/svg_components/CloseIcon";

interface Props {
    addBeneficiaryFormik: FormikProps<IAddBeneficiaryForm>;
}

const LocalSwiftTabs = ({ addBeneficiaryFormik }: Props) => {
    const [activeTab, setActiveTab] = useState("local");

    return (
        <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="mt-0 gap-0 md:mt-0"
        >
            <TabsList className="mt-[4px] min-h-[40px] w-fit p-1 md:m-[8px] md:mx-0 md:w-fit">
                <div className="mx-auto flex w-fit gap-[5px] overflow-auto md:w-full">
                    <TabsTrigger
                        value="local"
                        className="tab flex h-[36px] flex-0 cursor-pointer gap-[10px] font-normal text-[#717680] data-[state=active]:font-medium data-[state=active]:text-[#414651]"
                    >
                        Local bank account
                    </TabsTrigger>
                    <TabsTrigger
                        value="iban"
                        className="tab flex h-[36px] flex-0 cursor-pointer gap-[10px] font-normal text-[#717680] data-[state=active]:font-medium data-[state=active]:text-[#414651]"
                    >
                        Local (IBAN)
                    </TabsTrigger>
                    <TabsTrigger
                        value="swift"
                        className="tab flex h-[36px] flex-0 cursor-pointer gap-[10px] font-normal text-[#717680] data-[state=active]:font-medium data-[state=active]:text-[#414651]"
                    >
                        SWIFT
                    </TabsTrigger>
                </div>
            </TabsList>
            <TabsContent value="local" className="w-full">
                <div className="mt-2 flex w-full flex-col gap-[20px] md:mt-1">
                    <div className="flex w-full flex-col gap-[7px]">
                        <Label className="mb-[px] text-[13px] text-[#414651]">
                            UK Sort Code
                        </Label>

                        <Input
                            name="sortCode"
                            value={addBeneficiaryFormik.values.sortCode}
                            onChange={addBeneficiaryFormik.handleChange}
                            placeholder="Enter account number"
                            type="number"
                            error={
                                addBeneficiaryFormik?.errors?.sortCode?.length
                                    ? addBeneficiaryFormik?.errors?.sortCode
                                          ?.length > 0
                                    : false
                            }
                            hint={addBeneficiaryFormik?.errors?.sortCode}
                        />
                    </div>

                    <div className="flex w-full flex-col gap-[7px]">
                        <Label className="mb-[px] text-[13px] text-[#414651]">
                            Account number 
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

                    <div className="flex h-[92px] w-full items-center gap-[12px] rounded-[12px] border border-[#D5D7DA] p-[10px] md:p-[16px]">
                        <span className="flex h-[35px] w-[35px] items-center justify-center rounded-full md:border md:border-[#CA8504]">
                            <AlertCircle strokeColor="#CA8504" />
                        </span>
                        <div className="flex gap-1">
                            <p className="m-0 max-w-[330px] text-[11px] leading-[14px] font-normal text-[#535862] md:text-[14px] md:leading-[20px]">
                                Local bank transfer is your quickest and most
                                affordable option, send to a local bank details
                                for smooth and instant delivery.
                            </p>

                            <CloseIcon />
                        </div>
                    </div>
                </div>
            </TabsContent>
            <TabsContent value="iban" className="w-full">
                <div className="mt-2 flex w-full flex-col gap-[20px] md:mt-1">
                    <div className="flex w-full flex-col gap-[7px]">
                        <Label className="mb-[px] text-[13px] text-[#414651]">
                            IBAN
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
                            Bank Code
                        </Label>

                        <Input
                            name="bankCode"
                            value={addBeneficiaryFormik.values.bankCode}
                            onChange={addBeneficiaryFormik.handleChange}
                            placeholder="Enter BIC code"
                            type="number"
                            error={
                                addBeneficiaryFormik?.errors?.bankCode?.length
                                    ? addBeneficiaryFormik?.errors?.bankCode
                                          ?.length > 0
                                    : false
                            }
                            hint={addBeneficiaryFormik?.errors?.bankCode}
                        />
                    </div>

                    <div className="flex h-[92px] w-full items-center gap-[12px] rounded-[12px] border border-[#D5D7DA] p-[10px] md:p-[16px]">
                        <span className="flex h-[35px] w-[35px] items-center justify-center rounded-full md:border md:border-[#CA8504]">
                            <AlertCircle strokeColor="#CA8504" />
                        </span>
                        <div className="flex gap-1">
                            <p className="m-0 max-w-[330px] text-[11px] leading-[14px] font-normal text-[#535862] md:text-[14px] md:leading-[20px]">
                                Local bank transfer is your quickest and most
                                affordable option, send to a local bank details
                                for smooth and instant delivery.
                            </p>

                            <CloseIcon />
                        </div>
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

                    <div className="flex h-[92px] w-full items-center gap-[12px] rounded-[12px] border border-[#D5D7DA] p-[10px] md:p-[16px]">
                        <span className="flex h-[35px] w-[35px] items-center justify-center rounded-full md:border md:border-[#CA8504]">
                            <AlertCircle strokeColor="#CA8504" />
                        </span>
                        <div className="flex gap-1">
                            <p className="m-0 max-w-[330px] text-[11px] leading-[14px] font-normal text-[#535862] md:text-[14px] md:leading-[20px]">
                                SWIFT payout may cost more and take longer to
                                process. For a faster and cheaper option, payout
                                to a local currency. 
                            </p>

                            <CloseIcon />
                        </div>
                    </div>
                </div>
            </TabsContent>
        </Tabs>
    );
};

export default LocalSwiftTabs;
