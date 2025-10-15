import { FormattedAccount } from "@/apiSlices/accounts/accountsAPI.types";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import EyeIcon from "../../svg_components/EyeIcon";
import CrossedEyeIcon from "../../svg_components/CrossedEyeIcon";
import PlusIcon from "../../svg_components/PlusIcon";
import MoneyNoteIcon from "../../svg_components/MoneyNoteIcon";
import TiltedSendIcon from "../../svg_components/TiltedSendIcon";
import RefreshIcon from "../../svg_components/RefreshIcon";
import Image from "next/image";
import { useAppSelector } from "@/redux/hook";
import { getDashboardData } from "@/redux/dashboard/dashboardSlice";
import { countryNameToFlagMap } from "@/constants/maps";
import { useRouter } from "next/navigation";
import { getCurrencyDetails } from "@/redux/settings/settingsSlice";

const BalanceCard = ({
    isLoading,
    isAccounts,
    allAccounts,
    isAccountBalanceVisible,
    toggleBalanceVisibility,
    onCreateAccount,
    onFundAccount,
    onSwapCurrency,
}: {
    isLoading: boolean;
    isAccounts: boolean;
    allAccounts: FormattedAccount[];
    isAccountBalanceVisible: boolean;
    toggleBalanceVisibility: () => void;
    onCreateAccount: () => void;
    onFundAccount: () => void;
    onSwapCurrency: () => void;
}) => {
    const currencyDetails = useAppSelector(getCurrencyDetails);
    const {
        activeAccount: { currencyCode, balance, network },
    } = useAppSelector(getDashboardData);
    const currencySymbol = currencyDetails[currencyCode]?.sign || "";
    const router = useRouter();

    if (isLoading) {
        return <Skeleton className="h-[146px] w-full" />;
    }

    return (
        <section className="dark-wavy-bg flex h-[146px] w-full items-center justify-between rounded-[12px] border bg-[#535151] p-[15px] lg:p-[20px] dark:border-[#000]">
            <div className="flex h-[59px] flex-col gap-[12px]">
                <div className="relative flex gap-[7px]">
                    {isAccounts ? (
                        <>
                            <Image
                                src={`data:image/png;base64,${countryNameToFlagMap[currencyCode]}`}
                                alt="country flag"
                                width={24}
                                height={24}
                                className="h-[24px] w-[24px] rounded-full"
                            />

                            {network !== "" && (
                                <Image
                                    src={`data:image/png;base64,${countryNameToFlagMap[network]}`}
                                    alt="crypto network"
                                    width={10}
                                    height={10}
                                    className="absolute top-3 left-3.5 h-[10px] w-[10px] rounded-full"
                                />
                            )}
                        </>
                    ) : null}
                    <button
                        onClick={toggleBalanceVisibility}
                        className="m-0 flex cursor-pointer items-center gap-2 text-[12px] font-normal text-[#D5D7DA]"
                    >
                        Available Balance
                        {isAccountBalanceVisible ? (
                            <EyeIcon />
                        ) : (
                            <CrossedEyeIcon />
                        )}
                    </button>
                </div>
                <p className="text-[24px] leading-[120%] text-white">
                    {isAccountBalanceVisible
                        ? `${currencySymbol || ""}${balance || "0.00"}`
                        : "****"}
                </p>
            </div>

            {isAccounts ? (
                <div className="flex items-center gap-0 md:gap-[16px]">
                    <Button
                        onClick={onFundAccount}
                        variant={"primary"}
                        type="button"
                        className="flex h-[50px] w-[100px] cursor-pointer items-center gap-[7px] rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-normal text-[#fff] md:h-[42px]"
                    >
                        <MoneyNoteIcon />
                        Fund
                    </Button>
                    <Button
                        type="button"
                        className="hidden h-[50px] w-auto cursor-pointer items-center gap-[7px] rounded-[7px] bg-[#fff] p-0 px-[18px] py-[5px] text-right font-normal text-[#414651] hover:bg-[#fff] md:flex md:h-[42px] dark:bg-[#0C0E12] dark:text-[#CECFD2]"
                        onClick={onSwapCurrency}
                    >
                        <RefreshIcon />
                        Swap Currency
                    </Button>
                    {/* <Button
                        type="button"
                        className="hidden h-[50px] w-auto cursor-pointer items-center gap-[7px] rounded-[7px] bg-[#fff] p-0 px-[18px] py-[5px] text-right font-normal text-[#414651] hover:bg-[#fff] md:flex md:h-[42px] dark:bg-[#0C0E12] dark:text-[#CECFD2]"
                        onClick={() => router.push("/fx-transfers")}
                    >
                        <TiltedSendIcon />
                        Instant FX
                    </Button> */}
                </div>
            ) : (
                <Button
                    onClick={onCreateAccount}
                    className="flex h-[50px] w-[160px] cursor-pointer items-center gap-[6px] rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-normal text-[#fff] hover:bg-[#EAAA08] md:h-[42px] md:w-[175px]"
                >
                    <PlusIcon strokeColor="#FDE272" />
                    Request Account
                </Button>
            )}
        </section>
    );
};

export default BalanceCard;
