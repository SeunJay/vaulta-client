import React, { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FormikProps } from "formik";
import SearchableSelect from "@/components/form/input/SearchableSelect";
import { accountTypeOptions } from "@/constants";
import { IAddBeneficiaryForm } from "./validationSchema";

interface Props {
    addBeneficiaryFormik: FormikProps<IAddBeneficiaryForm>;
    handlePaymentMethodChange: (method: string) => void;
}

const ACHSwiftTabs = ({
    addBeneficiaryFormik,
    handlePaymentMethodChange,
}: Props) => {
    const [activeTab, setActiveTab] = useState("ach");

    useEffect(() => {
        handlePaymentMethodChange("ach");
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
            <TabsList className="mt-[4px] min-h-[40px] w-fit bg-white p-1 md:m-[8px] md:mx-0 md:w-fit dark:bg-[#0C0E12]">
                <div className="mx-auto flex w-fit gap-[8px] overflow-auto md:w-full">
                    <TabsTrigger
                        value="ach"
                        className="tab flex h-[36px] flex-0 cursor-pointer gap-[10px] border border-[#E9EAEB] bg-[#fafafa] font-normal text-[#717680] data-[state=active]:border-[#EAAA08] data-[state=active]:font-medium data-[state=active]:text-[#414651] dark:bg-[#0C0E12] dark:data-[state=active]:border-[#EAAA08]"
                    >
                        ACH
                    </TabsTrigger>
                    <TabsTrigger
                        value="wire"
                        className="tab flex h-[36px] flex-0 cursor-pointer gap-[10px] border border-[#E9EAEB] bg-[#fafafa] font-normal text-[#717680] data-[state=active]:border-[#EAAA08] data-[state=active]:font-medium data-[state=active]:text-[#414651] dark:bg-[#0C0E12] dark:data-[state=active]:border-[#EAAA08]"
                    >
                        Local Wire
                    </TabsTrigger>
                    <TabsTrigger
                        value="swift"
                        className="tab flex h-[36px] flex-0 cursor-pointer gap-[10px] border border-[#E9EAEB] bg-[#fafafa] font-normal text-[#717680] data-[state=active]:border-[#EAAA08] data-[state=active]:font-medium data-[state=active]:text-[#414651] dark:bg-[#0C0E12] dark:data-[state=active]:border-[#EAAA08]"
                    >
                        SWIFT
                    </TabsTrigger>
                </div>
            </TabsList>
            <TabsContent value="ach" className="w-full">
                <div className="mt-2 flex w-full flex-col gap-[20px] md:mt-1">
                    <div className="flex w-full flex-col gap-[7px]">
                        <Label className="mb-[px] text-[13px] text-[#414651]">
                            Account Number 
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

                    <div className="flex w-full flex-col gap-[7px]">
                        <Label className="mb-[px] text-[13px] text-[#414651]">
                            ACH Routing Number
                        </Label>

                        <Input
                            name="routing_number"
                            value={addBeneficiaryFormik.values.routing_number}
                            onChange={addBeneficiaryFormik.handleChange}
                            placeholder="Enter routing number"
                            type="text"
                            error={
                                addBeneficiaryFormik?.errors?.routing_number
                                    ?.length
                                    ? addBeneficiaryFormik?.errors
                                          ?.routing_number?.length > 0
                                    : false
                            }
                            hint={addBeneficiaryFormik?.errors?.routing_number}
                        />
                    </div>

                    <div className="flex w-full flex-col gap-[7px]">
                        <Label className="mb-[px] text-[13px] text-[#414651]">
                            Account Type
                        </Label>

                        <SearchableSelect
                            name="ach_account_type"
                            options={accountTypeOptions}
                            selected={
                                addBeneficiaryFormik.values.ach_account_type
                            }
                            handleSelected={() => {}}
                            onChange={addBeneficiaryFormik.handleChange}
                            error={
                                addBeneficiaryFormik?.errors?.ach_account_type
                                    ?.length
                                    ? addBeneficiaryFormik?.errors
                                          ?.ach_account_type?.length > 0
                                    : false
                            }
                            hint={
                                addBeneficiaryFormik?.errors?.ach_account_type
                            }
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
                            type="type"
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
                            Bank Address
                        </Label>

                        <Input
                            name="bank_address"
                            value={addBeneficiaryFormik.values.bank_address}
                            onChange={addBeneficiaryFormik.handleChange}
                            placeholder="Enter bank name"
                            type="type"
                            error={
                                addBeneficiaryFormik?.errors?.bank_address
                                    ?.length
                                    ? addBeneficiaryFormik?.errors?.bank_address
                                          ?.length > 0
                                    : false
                            }
                            hint={addBeneficiaryFormik?.errors?.bank_address}
                        />
                    </div>
                </div>
            </TabsContent>
            <TabsContent value="wire" className="w-full">
                <div className="mt-2 flex w-full flex-col gap-[20px] md:mt-1">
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

                    <div className="flex w-full flex-col gap-[7px]">
                        <Label className="mb-[px] text-[13px] text-[#414651]">
                            Wire Routing Number
                        </Label>

                        <Input
                            name="wire_routing_number"
                            value={
                                addBeneficiaryFormik.values.wire_routing_number
                            }
                            onChange={addBeneficiaryFormik.handleChange}
                            placeholder="Enter routing number"
                            type="text"
                            error={
                                addBeneficiaryFormik?.errors
                                    ?.wire_routing_number?.length
                                    ? addBeneficiaryFormik?.errors
                                          ?.wire_routing_number?.length > 0
                                    : false
                            }
                            hint={
                                addBeneficiaryFormik?.errors
                                    ?.wire_routing_number
                            }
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
                            type="type"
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
                            Bank Address
                        </Label>

                        <Input
                            name="bank_address"
                            value={addBeneficiaryFormik.values.bank_address}
                            onChange={addBeneficiaryFormik.handleChange}
                            placeholder="Enter bank name"
                            type="type"
                            error={
                                addBeneficiaryFormik?.errors?.bank_address
                                    ?.length
                                    ? addBeneficiaryFormik?.errors?.bank_address
                                          ?.length > 0
                                    : false
                            }
                            hint={addBeneficiaryFormik?.errors?.bank_address}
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

                    <div className="flex w-full flex-col gap-[7px]">
                        <Label className="mb-[px] text-[13px] text-[#414651]">
                            Routing
                        </Label>

                        <Input
                            name="swift_routing_number"
                            value={
                                addBeneficiaryFormik.values.swift_routing_number
                            }
                            onChange={addBeneficiaryFormik.handleChange}
                            placeholder="Enter routing number"
                            type="text"
                            error={
                                addBeneficiaryFormik?.errors
                                    ?.swift_routing_number?.length
                                    ? addBeneficiaryFormik?.errors
                                          ?.swift_routing_number?.length > 0
                                    : false
                            }
                            hint={
                                addBeneficiaryFormik?.errors
                                    ?.swift_routing_number
                            }
                        />
                    </div>

                    <div className="flex w-full flex-col gap-[7px]">
                        <Label className="mb-[px] text-[13px] text-[#414651]">
                            SWIFT/BIC Code
                        </Label>

                        <Input
                            name="swift_code"
                            value={addBeneficiaryFormik.values.swift_code}
                            onChange={addBeneficiaryFormik.handleChange}
                            placeholder="Enter BIC code"
                            type="text"
                            error={
                                addBeneficiaryFormik?.errors?.swift_code?.length
                                    ? addBeneficiaryFormik?.errors?.swift_code
                                          ?.length > 0
                                    : false
                            }
                            hint={addBeneficiaryFormik?.errors?.swift_code}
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
                            type="type"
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
                            Bank Address
                        </Label>

                        <Input
                            name="bank_address"
                            value={addBeneficiaryFormik.values.bank_address}
                            onChange={addBeneficiaryFormik.handleChange}
                            placeholder="Enter bank name"
                            type="type"
                            error={
                                addBeneficiaryFormik?.errors?.bank_address
                                    ?.length
                                    ? addBeneficiaryFormik?.errors?.bank_address
                                          ?.length > 0
                                    : false
                            }
                            hint={addBeneficiaryFormik?.errors?.bank_address}
                        />
                    </div>
                </div>
            </TabsContent>
        </Tabs>
    );
};

export default ACHSwiftTabs;
