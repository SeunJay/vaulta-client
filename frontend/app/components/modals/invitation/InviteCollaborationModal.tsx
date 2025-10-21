import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { DialogDescription } from "@radix-ui/react-dialog";
import useInviteCollaborationController from "./useInviteCollaborationController";
import { Spinner } from "@/components/ui/Spinner";

interface ModalProps {
    isOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
    handler: () => void;
    handleEmailChange: (email: string) => void;
}

const InviteCollaboratorModal = ({
    isOpen,
    handleModalVisibility,
    handler,
    handleEmailChange,
}: ModalProps) => {
    const { formValues, isLoading } = useInviteCollaborationController({
        handler,
        handleEmailChange,
    });

    return (
        <Dialog open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            <DialogContent className="!max-w-[480px] overflow-hidden px-5 pb-[25px] dark:border-white">
                {" "}
                <DialogHeader className="flex flex-col gap-[16px]">
                    <div className="flex flex-col gap-[4px]">
                        <DialogTitle className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27] dark:text-white">
                            Invite Collaborator
                        </DialogTitle>

                        <DialogDescription className="m-0 text-[14px] leading-[20px] font-normal text-[#535862]">
                            Invite trusted members to help complete your
                            verification faster.
                        </DialogDescription>
                    </div>
                </DialogHeader>
                <form className="w-full" onSubmit={formValues.handleSubmit}>
                    <div className="flex w-full flex-col gap-[7px]">
                        <Label className="mb-[px] text-[13px] text-[#414651]">
                            Email
                            <span className="text-red-500">*</span>{" "}
                        </Label>

                        <Input
                            name="email"
                            value={formValues.values.email}
                            onChange={formValues.handleChange}
                            placeholder=""
                            type="type"
                            error={
                                formValues?.errors?.email?.length
                                    ? formValues?.errors?.email?.length > 0
                                    : false
                            }
                            hint={formValues?.errors?.email}
                        />
                    </div>
                    <div className="mx-auto mt-[30px] flex w-full flex-col gap-[18px]">
                        <DialogFooter className="flex !justify-start gap-2.5">
                            <Button
                                type="button"
                                className="w-full flex-1 rounded-[5px] border !bg-[#fff] text-[14px] !text-[#414651]"
                                onClick={() => {
                                    handleModalVisibility(false);
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant={"primary"}
                                className="w-full flex-1 rounded-[5px] bg-[#EAAA08] text-[14px] !text-[#fff]"
                                disabled={
                                    Object.values(formValues.errors).length >
                                        0 || isLoading
                                }
                            >
                                {isLoading ? <Spinner /> : "Invite"}
                            </Button>
                        </DialogFooter>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default InviteCollaboratorModal;
