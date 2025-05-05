import { useEffect, useState } from "react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useAppDispatch } from "@/redux/hook";
import {
    updatedActiveDirectorId,
    updateDirectorsInfoKybEditMode,
} from "@/redux/kyb/kybSlice";
import EditIcon from "@/components/svg_components/EditIcon";
import { DefaultDirector } from "../directors-info/director-info/validationSchema";
import KybInfoItem from "../kyb-info/KybInfoItem";
import { capitalizeFirstLetter, formatDateAsText } from "@/lib/utils";
import { useParams } from "next/navigation";
import { APIStatus } from "@/types";
import { toast } from "react-toastify";
import { decisionOptions } from "@/constants";
import PreviewKybDoc from "../preview-kyb-doc/PreviewKybDoc";
import useSingleDirectorInfoController from "../directors-info/director-info/useSingleDirectorInfoController";
import SuccessIcon from "@/components/svg_components/SuccessIcon";
import ConfirmationModal from "@/components/modals/confirmation/ConfirmationModal";
import RefreshIcon from "@/components/svg_components/RefreshIcon";

interface Props {
    director: DefaultDirector;
    approvalStatus: string;
    handleApprovalModalVisibility: (status: boolean) => void;
    handleReviewModalVisibility: (status: boolean) => void;
}

export default function DirectorInfoItem({
    director,
    approvalStatus,
    handleApprovalModalVisibility,
    handleReviewModalVisibility,
}: Props) {
    const [confirmModal, setConfirmModal] = useState(false);
    const [directorId, setDirectorId] = useState("");

    const params = useParams();
    const businessId = params.id as string;
    const [openItem, setOpenItem] = useState<string | undefined>("");

    const firstName = director.full_name.split(" ")[0];
    const lastName = director.full_name.split(" ")[1];

    const fullName = `${capitalizeFirstLetter(firstName)} ${capitalizeFirstLetter(lastName)}`;

    const dispatch = useAppDispatch();

    const { verifyDirectorInfo, verifyDirectorInfoLoading, verifySuccessful } =
        useSingleDirectorInfoController({
            directorId: director.id,
        });


    const handleConfirmModalVisibility = (status: boolean) => {
        setConfirmModal(status);
    };

    useEffect(() => {
        if (verifySuccessful) {
            setConfirmModal(true);
        }
    }, [verifySuccessful]);

    return (
        <Accordion
            type="single"
            collapsible
            value={openItem}
            onValueChange={setOpenItem}
        >
            <AccordionItem value="item-1">
                <AccordionTrigger className="h-[56px] rounded-[10px] bg-[#FAFAFA] px-3.5 no-underline hover:no-underline focus:no-underline">
                    <div className="flex w-full items-center justify-between">
                        {openItem ? (
                            <h2 className="m-0 font-medium text-[#181D27]">
                                Director’s Information
                            </h2>
                        ) : (
                            <h2 className="m-0 font-medium text-[#181D27]">
                                {fullName}
                            </h2>
                        )}

                        {openItem ? (
                            <>
                                {director.status !== "approved" && (
                                    <span
                                        className="flex cursor-pointer items-center gap-1.5"
                                        onClick={() => {
                                            dispatch(
                                                updatedActiveDirectorId(
                                                    director.id,
                                                ),
                                            );
                                            dispatch(
                                                updateDirectorsInfoKybEditMode(
                                                    true,
                                                ),
                                            );
                                        }}
                                    >
                                        <EditIcon />
                                        <span className="text-[14px] font-medium text-[#535862]">
                                            Edit
                                        </span>
                                    </span>
                                )}
                            </>
                        ) : (
                            <span
                                className={`flex h-[22px] w-auto items-center justify-center rounded-[10px] border ${director.status === "approved" ? "border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]" : director.status === "rejected" ? "border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]" : director.status === "in-review" ? "border-[#FEDF89] bg-[#FFFAEB] text-[#B54708]" : ""} px-1.5 text-[12px]`}
                            >
                                {capitalizeFirstLetter(director.status)}
                            </span>
                        )}
                    </div>
                </AccordionTrigger>
                <AccordionContent className="flex w-full flex-col gap-4 border border-t-0 border-[#E9EAEB] px-3 py-3">
                    <KybInfoItem
                        name="Ultimate Beneficiary"
                        value={director?.is_ubo ? "Yes" : "No"}
                    />
                    <KybInfoItem
                        name="Name"
                        value={
                            `${capitalizeFirstLetter(firstName)} ${capitalizeFirstLetter(lastName)}` ||
                            "-"
                        }
                    />
                    <KybInfoItem
                        name="Phone Number"
                        value={director?.phone_number || "-"}
                    />
                    <KybInfoItem name="Email" value={director?.email || "-"} />
                    <KybInfoItem
                        name="Date of Birth"
                        value={
                            director.date_of_birth
                                ? formatDateAsText(director.date_of_birth)
                                : ""
                        }
                    />
                    <KybInfoItem
                        name="Government-issued ID Type"
                        value={director?.valid_id_type || "-"}
                    />

                    <div className="flex w-full items-center justify-between">
                        <h2 className="m-0 text-[14px] font-normal text-[#535862]">
                            ID Number
                        </h2>

                        <div className="flex items-center gap-2.5">
                            <button
                                className="flex h-[22px] w-auto items-center justify-center gap-1 rounded-[8px] border border-[#D5D7DA] px-2 py-2 text-[12px]"
                                onClick={() => {
                                    verifyDirectorInfo(director.id);
                                }}
                            >
                                <span>
                                    <RefreshIcon />
                                </span>{" "}
                                {verifyDirectorInfoLoading
                                    ? "loading..."
                                    : "Verify"}
                            </button>

                            <h2 className="m-0 flex items-center gap-2 text-[14px] font-medium text-[#181D27]">
                                {director?.valid_id_number || "-"}
                            </h2>
                        </div>
                    </div>
                    <KybInfoItem
                        name="Country of Residence"
                        value={director?.country_of_residence || "-"}
                        isCountry
                    />
                    <KybInfoItem
                        name="Citizenship"
                        value={director?.citizenship || "-"}
                        isCountry
                    />
                    <KybInfoItem
                        name="Shareholding"
                        value={director?.shares ? `${director?.shares}%` : "-"}
                    />
                    <KybInfoItem
                        name="BVN (if Nigerian)"
                        value={director?.bvn ? `${director?.bvn}` : "-"}
                    />
                    <KybInfoItem
                        name="Address"
                        value={director?.address ? `${director?.address}` : "-"}
                    />
                    <KybInfoItem
                        name="State"
                        value={director?.state ? `${director?.state}` : "-"}
                    />
                    <KybInfoItem
                        name="City"
                        value={director?.city ? `${director?.city}` : "-"}
                    />
                    <KybInfoItem
                        name="Postal Code"
                        value={
                            director?.postal_code
                                ? `${director?.postal_code}`
                                : "-"
                        }
                    />
                    <PreviewKybDoc
                        name="Proof Of Address"
                        value={director?.proof_of_address_url || ""}
                        documentType={""}
                        uploadSignoffStatus={true}
                    />
                    <PreviewKybDoc
                        name="Govt ID Card"
                        value={director?.valid_id_url || ""}
                        documentType={""}
                        uploadSignoffStatus={true}
                    />
                    <KybInfoItem
                        name="Politically Exposed Person (PEP)"
                        value={
                            director?.pep
                                ? `${capitalizeFirstLetter(director?.pep)}`
                                : "-"
                        }
                    />
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    );
}
