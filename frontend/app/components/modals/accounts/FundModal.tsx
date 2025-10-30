import React, { useRef, useState } from "react";
import * as Yup from "yup";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BankTransferForm from "./BankTransferForm";
import SwapForm from "./SwapForm";
import CustomBaseModal from "../CustomBaseModal";
import AccountSwitcher from "@/components/payouts/_partial/AccountSwitcher";
import { useFetchOneCryptoWalletQuery } from "@/apiSlices/crypto-wallet/cryptoWalletAPISlice";
import { useFetchOneAccountQuery } from "@/apiSlices/accounts/accountAPISlice";
import { useFormik } from "formik";
import CollectionAccount from "./CollectionAccount";
import { useCreateDepositMutation } from "@/apiSlices/payments/paymentsAPISlice";
import { TransactionSourceString } from "@/apiSlices/payments/paymentsAPI.types";
import { APIStatus } from "@/types";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

interface Props {
    isOpen: boolean;
    symbol: string;
    id: string;
    currencyCode: string;
    balance: string;
    network: string;
    handleModalVisibility: (status: boolean) => void;
    onOtpModalTrigger: () => void;
}

const cryptoCurrencies = ["USDT", "USDC"];

const initialValues: { amount: string } = {
    amount: "",
};

const validationSchema = Yup.object().shape({
    amount: Yup.string().required("Amount is required"),
});

const FundModal = ({
    isOpen,
    handleModalVisibility,
    symbol,
    currencyCode,
    balance,
    id,
    network,
    onOtpModalTrigger,
}: Props) => {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("asset-transfer");
    const [collectionAccount, setCollectionAccount] = useState({
        accountName: "",
        accountNumber: "",
        bankName: "",
        depositRef: "",
    });
    const [showCollectionAccount, setShowCollectionAccount] = useState(false);

    const { data, isFetching } = cryptoCurrencies.includes(currencyCode)
        ? useFetchOneCryptoWalletQuery({ id })
        : useFetchOneAccountQuery({ id });

    const [createDeposit, { isLoading }] = useCreateDepositMutation();

    const accountStatus = data?.data.status || "";
    const accountName = data?.data.account_name || "";

    const hasVirtualAccount = accountStatus === "active" && accountName !== "";

    const modalRef = useRef<HTMLDivElement | null>(null);

    const handleCollectionAccountVisibility = (status: boolean) => {
        setShowCollectionAccount(status);
    };

    const fundWalletForm = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            // Handle form submission
        },
    });

    const handleCreateDeposit = async () => {
        const payload = {
            amount: !cryptoCurrencies.includes(currencyCode)
                ? parseFloat(fundWalletForm.values.amount) * 100
                : parseFloat(fundWalletForm.values.amount),
            destination: cryptoCurrencies.includes(currencyCode)
                ? TransactionSourceString.CryptoWallet
                : TransactionSourceString.Account,
            destination_id: id,
        };
        try {
            const response = await createDeposit(payload).unwrap();
            if (response.status === APIStatus.Success) {
                setCollectionAccount({
                    accountName: response.data.account_name,
                    accountNumber: response.data.account_number,
                    bankName: response.data.bank_name,
                    depositRef: response.data.deposit_ref,
                });
                setShowCollectionAccount(true);
            }
        } catch (error: any) {
            toast.error(error.data.message);
        }
    };

    return (
        <CustomBaseModal
            isOpen={isOpen}
            onClickAway={() => handleModalVisibility(false)}
            modalClassName="bg-[white] p-[20px] w-full dark:border-[#c6c3c3]"
            modalContentClassName="w-full md:max-w-[480px] overflow-y-auto p-[20px] rounded-[15px] no-scrollbar"
        >
            <div className="flex flex-col gap-[16px] dark:border-[#373A41]">
                <div className="flex flex-col gap-[4px]">
                    <h2 className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27] dark:text-[#fff]">
                        Fund Wallet
                    </h2>

                    <p className="m-0 text-[14px] leading-[20px] font-normal text-[#535862] dark:text-[#76797f]">
                        Make a transfer to the account details below.
                    </p>
                </div>
            </div>

            {!showCollectionAccount ? (
                <>
                    {" "}
                    {activeTab === "asset-transfer" && (
                        <div className="mt-[20px] flex w-full flex-col gap-[6px]">
                            <h2 className="m-0 text-[14px] font-medium text-[#414651] dark:text-white">
                                Wallet
                            </h2>

                            <AccountSwitcher
                                id={id}
                                currencyCode={currencyCode}
                                balance={balance}
                                network={network ?? ""}
                            />
                        </div>
                    )}
                    <div className="mt-[20px] flex w-full flex-col gap-[6px]">
                        <h2 className="m-0 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                            How do you want to send money?
                        </h2>

                        <Tabs
                            value={activeTab}
                            onValueChange={setActiveTab}
                            className="mt-0 gap-0 md:mt-0"
                        >
                            <TabsList className="mx-auto min-h-[42px] w-full bg-white p-0 md:mx-0 md:w-fit md:p-1 dark:bg-[#0C0E12]">
                                <div className="no-scrollbar mx-auto flex w-[95%] gap-[15px] overflow-auto md:w-full dark:bg-[#13161B]">
                                    <TabsTrigger
                                        value="asset-transfer"
                                        className="flex h-[40px] w-fit flex-0 cursor-pointer justify-start gap-0 rounded-[0px] px-0 text-left text-[14px] font-normal text-[#717680] !shadow-none hover:font-normal hover:!text-[#A15C07] data-[state=active]:border-b-[#CA8504] data-[state=active]:!bg-transparent data-[state=active]:font-normal data-[state=active]:text-[#A15C07] dark:border-x-0 dark:border-t-0 dark:!shadow-none dark:hover:bg-[#13161B] dark:data-[state=active]:border-b-[#CA8504] dark:data-[state=active]:text-[#A15C07]"
                                    >
                                        {!cryptoCurrencies.includes(
                                            currencyCode,
                                        )
                                            ? "Bank Transfer"
                                            : "Asset Transfer"}
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="swap"
                                        className="flex h-[40px] w-fit flex-0 cursor-pointer justify-start gap-0 rounded-[0px] px-0 text-left text-[14px] font-normal text-[#717680] !shadow-none hover:font-normal hover:!text-[#A15C07] data-[state=active]:border-b-[#CA8504] data-[state=active]:!bg-transparent data-[state=active]:font-normal data-[state=active]:text-[#A15C07] dark:border-x-0 dark:border-t-0 dark:!shadow-none dark:hover:bg-[#13161B] dark:data-[state=active]:border-b-[#CA8504] dark:data-[state=active]:text-[#A15C07]"
                                    >
                                        Swap Currency
                                    </TabsTrigger>
                                </div>
                            </TabsList>

                            <TabsContent
                                value="asset-transfer"
                                className="w-full"
                            >
                                <BankTransferForm
                                    id={id}
                                    data={data}
                                    formik={fundWalletForm}
                                    isFetching={isFetching}
                                    isCreatingDeposit={isLoading}
                                    currencyCode={currencyCode}
                                    hasVirtualAccount={hasVirtualAccount}
                                    handleCreateDeposit={handleCreateDeposit}
                                    handleModalVisibility={
                                        handleModalVisibility
                                    }
                                />
                            </TabsContent>
                            <TabsContent value="swap" className="w-full">
                                <SwapForm
                                    handleModalVisibility={
                                        handleModalVisibility
                                    }
                                    popoverContainer={modalRef}
                                    onOtpModalTrigger={onOtpModalTrigger}
                                />
                            </TabsContent>
                        </Tabs>
                    </div>
                </>
            ) : (
                <CollectionAccount
                    resetForm={() => fundWalletForm.resetForm()}
                    callback={() => router.push("/transactions")}
                    collectionAccount={collectionAccount}
                    handleModalVisibility={handleModalVisibility}
                    handleCollectionAccountVisibility={
                        handleCollectionAccountVisibility
                    }
                />
            )}
        </CustomBaseModal>
    );
};

export default FundModal;
