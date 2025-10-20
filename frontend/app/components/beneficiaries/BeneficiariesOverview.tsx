import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AccountBeneficiaries from "./AccountBeneficiaries";
import CryptoBeneficiaries from "./CryptoBeneficiaries";

const BeneficiariesOverview = () => {
    return (
        <main className="h-auto w-full">
            <Tabs
                defaultValue="currencies"
                className="mt-0 h-auto gap-0 md:mt-0"
            >
                <TabsList className="!flex h-[44px] w-fit max-w-[201px] justify-start border border-[#E9EAEB] p-1 dark:border-[#F5F5F5] dark:bg-[#0C0E12]">
                    <TabsTrigger
                        value="currencies"
                        className="flex h-[36px] !w-[108px] flex-1 cursor-pointer gap-1.5 border p-[8px] text-[14px] font-normal text-[#717680] data-[state=active]:!border-[#E9EAEB] data-[state=active]:font-medium data-[state=active]:text-[#414651] dark:data-[state=active]:bg-[#262a31]"
                    >
                        Currency
                    </TabsTrigger>
                    <TabsTrigger
                        value="assets"
                        className="flex h-[36px] !w-[108px] flex-1 cursor-pointer gap-1.5 border p-[8px] text-[14px] font-normal text-[#717680] data-[state=active]:!border-[#E9EAEB] data-[state=active]:font-medium data-[state=active]:text-[#414651] dark:data-[state=active]:bg-[#262a31]"
                    >
                        Assets
                    </TabsTrigger>
                </TabsList>

                <TabsContent
                    value="currencies"
                    className="text-dark400_light900 mt-5 flex w-full flex-col gap-6"
                >
                    <AccountBeneficiaries />
                </TabsContent>
                <TabsContent
                    value="assets"
                    className="text-dark400_light900 mt-5 flex w-full flex-col gap-6"
                >
                    <CryptoBeneficiaries />
                </TabsContent>
            </Tabs>
        </main>
    );
};

export default BeneficiariesOverview;
