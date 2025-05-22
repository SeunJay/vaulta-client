import React from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { DialogDescription } from "@radix-ui/react-dialog";
import { useRouter } from "next/navigation";
import MailIcon from "@/components/svg_components/MailIcon";

interface ModalProps {
    isOpen: boolean;
    email: string;
    handleModalVisibility: (status: boolean) => void;
}

const InviteSentModal = ({
    isOpen,
    email,
    handleModalVisibility,
}: ModalProps) => {
    const router = useRouter();
    return (
        <Dialog open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            <DialogContent className="!max-w-[480px] overflow-hidden px-5 pb-[25px]">
                {" "}
                <DialogHeader className="flex flex-col items-center gap-[16px]">
                    <span className="flex h-[56px] w-[56px] items-center justify-center rounded-[12px] border border-[#D5D7DA]">
                        <MailIcon />
                    </span>
                    <div className="flex flex-col items-center gap-[4px]">
                        <DialogTitle className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27]">
                            Invite Sent
                        </DialogTitle>

                        <DialogDescription className="m-0 text-[14px] leading-[20px] font-normal text-[#535862]">
                            We sent an invitation link to {email}
                        </DialogDescription>
                    </div>
                </DialogHeader>
                <div className="mx-auto mt-[20px] flex w-full flex-col gap-[18px]">
                    <DialogFooter className="flex !justify-start gap-2.5">
                        <Button
                            type="button"
                            variant={"primary"}
                            className="w-full flex-1 rounded-[5px] bg-[#EAAA08] text-[14px] !text-[#fff]"
                            onClick={() => router.push("/kyb")}
                        >
                            Back To KYB
                        </Button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default InviteSentModal;
