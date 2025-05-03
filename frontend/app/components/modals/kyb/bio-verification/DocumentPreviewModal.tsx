import React from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import Image from "next/image";

interface Props {
    fileExtension: string;
    url: string;
    name: string;
    isOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
}

const DocumentPreviewModal = ({
    name,
    isOpen,
    url,
    fileExtension,
    handleModalVisibility,
}: Props) => {
    return (
        <Dialog open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            <DialogContent className="!max-w-[620px] overflow-hidden pb-[20px]">
                {" "}
                <DialogHeader className="flex flex-col gap-[16px]">
                    <DialogTitle className="m-0 text-[15px] leading-[24px] font-semibold text-[#181D27]">
                        Document Preview
                    </DialogTitle>

                    <DialogDescription className="m-0 text-[14px] leading-[20px] font-normal text-[#535862]">
                        {name}
                    </DialogDescription>
                </DialogHeader>
                <div className="mx-auto h-[700px] w-full overflow-y-auto">
                    {fileExtension === "pdf" ? (
                        <iframe
                            src={`https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`}
                            width="100%"
                            height="600px"
                        ></iframe>
                    ) : (
                        <Image
                            src={url}
                            width={600}
                            height={600}
                            className="object-fill"
                            alt="document preview"
                        />
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default DocumentPreviewModal;
