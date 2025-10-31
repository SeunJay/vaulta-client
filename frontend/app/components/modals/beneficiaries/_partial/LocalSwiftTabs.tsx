import React, { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FormikProps } from "formik";
import AlertCircle from "@/components/svg_components/AlertCircle";
import CloseIcon from "@/components/svg_components/CloseIcon";
import { IAddBeneficiaryForm } from "./validationSchema";

interface Props {
    addBeneficiaryFormik: FormikProps<IAddBeneficiaryForm>;
    handlePaymentMethodChange: (method: string) => void;
    tabToHide?: string;
}

const LocalSwiftTabs = ({
    handlePaymentMethodChange,
    addBeneficiaryFormik,
    tabToHide,
}: Props) => {
    const [activeTab, setActiveTab] = useState(
        tabToHide ? "sepa" : "faster-payment",
    );

    useEffect(() => {
        handlePaymentMethodChange("faster-payment");
    }, []);

    useEffect(() => {
        if (tabToHide) {
            handlePaymentMethodChange("sepa");
            handleTabChange("sepa");
        }
    }, [tabToHide]);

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
                    {!tabToHide && (
                        <TabsTrigger
                            value="faster-payment"
                            className="tab flex h-[36px] flex-0 cursor-pointer gap-[10px] border border-[#E9EAEB] bg-[#fafafa] font-normal text-[#717680] data-[state=active]:border-[#EAAA08] data-[state=active]:font-medium data-[state=active]:text-[#414651]"
                        >
                            Faster Payment
                        </TabsTrigger>
                    )}
                    <TabsTrigger
                        value="sepa"
                        className="tab flex h-[36px] flex-0 cursor-pointer gap-[10px] border border-[#E9EAEB] bg-[#fafafa] font-normal text-[#717680] data-[state=active]:border-[#EAAA08] data-[state=active]:font-medium data-[state=active]:text-[#414651]"
                    >
                        SEPA
                    </TabsTrigger>
                    <TabsTrigger
                        value="swift"
                        className="tab flex h-[36px] flex-0 cursor-pointer gap-[10px] border border-[#E9EAEB] bg-[#fafafa] font-normal text-[#717680] data-[state=active]:border-[#EAAA08] data-[state=active]:font-medium data-[state=active]:text-[#414651]"
                    >
                        SWIFT
                    </TabsTrigger>
                </div>
            </TabsList>
            <TabsContent value="faster-payment" className="w-full">
                <div className="mt-2 flex w-full flex-col gap-[20px] md:mt-1">
                    <div className="flex w-full flex-col gap-[7px]">
                        <Label className="mb-[px] text-[13px] text-[#414651]">
                            Account number 
                        </Label>

                        <Input
                            name="account_number"
                            value={addBeneficiaryFormik.values.account_number}
                            onChange={addBeneficiaryFormik.handleChange}
                            placeholder="Enter BIC code"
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
                            Sort Code
                        </Label>

                        <Input
                            name="sort_code"
                            value={addBeneficiaryFormik.values.sort_code}
                            onChange={addBeneficiaryFormik.handleChange}
                            placeholder="Enter account number"
                            type="text"
                            error={
                                addBeneficiaryFormik?.errors?.sort_code?.length
                                    ? addBeneficiaryFormik?.errors?.sort_code
                                          ?.length > 0
                                    : false
                            }
                            hint={addBeneficiaryFormik?.errors?.sort_code}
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
                            Bank Address
                        </Label>

                        <Input
                            name="bank_address"
                            value={addBeneficiaryFormik.values.bank_address}
                            onChange={addBeneficiaryFormik.handleChange}
                            placeholder="Enter bank name"
                            type="text"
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
            <TabsContent value="sepa" className="w-full">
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
                            SWIFT/BIC Code
                        </Label>

                        <Input
                            name="sepa_swift_code"
                            value={addBeneficiaryFormik.values.sepa_swift_code}
                            onChange={addBeneficiaryFormik.handleChange}
                            placeholder="Enter BIC code"
                            type="text"
                            error={
                                addBeneficiaryFormik?.errors?.sepa_swift_code
                                    ?.length
                                    ? addBeneficiaryFormik?.errors
                                          ?.sepa_swift_code?.length > 0
                                    : false
                            }
                            hint={addBeneficiaryFormik?.errors?.sepa_swift_code}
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
                            Bank Address
                        </Label>

                        <Input
                            name="bank_address"
                            value={addBeneficiaryFormik.values.bank_address}
                            onChange={addBeneficiaryFormik.handleChange}
                            placeholder="Enter bank name"
                            type="text"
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
