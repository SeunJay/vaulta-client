"use client";
import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import UserProfile from "./UserProfile";
import UserManagement from "./UserManagement";
import APISettings from "./APISettings";

const Settings = () => {
    const [activeTab, setActiveTab] = useState("profile");

    return (
        <div className="flex h-auto w-full flex-col gap-[32px]">
            <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="mt-0 w-full gap-0 md:mt-[-15px]"
            >
                <TabsList className="mx-auto min-h-[42px] w-full rounded-none border-x-0 border-t-0 bg-white p-0 md:mx-0 md:p-1 dark:bg-[#0C0E12]">
                    <div className="no-scrollbar mx-auto flex w-[95%] gap-[15px] overflow-auto md:w-full dark:bg-[#13161B]">
                        <TabsTrigger
                            value="profile"
                            className="flex h-[40px] w-fit flex-0 cursor-pointer justify-start gap-0 rounded-[0px] border-2 px-0 text-left text-[14px] font-normal text-[#717680] !shadow-none hover:font-normal hover:!text-[#A15C07] data-[state=active]:border-b-[#CA8504] data-[state=active]:font-normal data-[state=active]:text-[#A15C07] dark:border-x-0 dark:border-t-0 dark:!bg-transparent dark:!shadow-none dark:hover:bg-[#0C0E12] dark:data-[state=active]:!border-b-[#CA8504] dark:data-[state=active]:text-[#A15C07]"
                        >
                            Profile
                        </TabsTrigger>
                        {/* <TabsTrigger
                            value="user-management"
                            className="flex h-[40px] w-fit flex-0 cursor-pointer justify-start gap-0 rounded-[0px] border-2 px-0 text-left text-[14px] font-normal text-[#717680] !shadow-none hover:font-normal hover:!text-[#A15C07] data-[state=active]:border-b-[#CA8504] data-[state=active]:font-normal data-[state=active]:text-[#A15C07] dark:border-x-0 dark:border-t-0 dark:!bg-transparent dark:!shadow-none dark:hover:bg-[#0C0E12] dark:data-[state=active]:border-b-[#CA8504] dark:data-[state=active]:text-[#A15C07]"
                        >
                            User Management
                        </TabsTrigger> */}
                        <TabsTrigger
                            value="api"
                            className="flex h-[40px] w-fit flex-0 cursor-pointer justify-start gap-0 rounded-[0px] border-2 px-0 text-left text-[14px] font-normal text-[#717680] !shadow-none hover:font-normal hover:!text-[#A15C07] data-[state=active]:border-b-[#CA8504] data-[state=active]:font-normal data-[state=active]:text-[#A15C07] dark:border-x-0 dark:border-t-0 dark:!bg-transparent dark:!shadow-none dark:hover:bg-[#0C0E12] dark:data-[state=active]:border-b-[#CA8504] dark:data-[state=active]:text-[#A15C07]"
                        >
                            API
                        </TabsTrigger>
                    </div>
                </TabsList>

                <TabsContent
                    value="profile"
                    className="mt-[30px] w-full md:mt-[20px]"
                >
                    <UserProfile />
                </TabsContent>
                <TabsContent value="api" className="w-full">
                    <APISettings />
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default Settings;
