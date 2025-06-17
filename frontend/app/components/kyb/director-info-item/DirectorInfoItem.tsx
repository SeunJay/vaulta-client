import { useMemo, useState } from "react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { useAppDispatch } from "@/redux/hook";
import {
    updatedActiveDirectorId,
    updateDirectorsInfoKybEditMode,
} from "@/redux/kyb/kybSlice";
import EditIcon from "@/components/svg_components/EditIcon";
import { DefaultDirector } from "../directors-info/director-info/validationSchema";
import KybInfoItem from "../kyb-info/KybInfoItem";
import { capitalizeFirstLetter, formatDateAsText } from "@/lib/utils";
import PreviewKybDoc from "../preview-kyb-doc/PreviewKybDoc";
import VerifiedTick from "@/components/svg_components/VerifiedTick";
import { KybHistory } from "@/types/business";
import FeedbackModal from "@/components/modals/kyb/FeedbackModal";

interface Props {
    director: DefaultDirector;
}

export default function DirectorInfoItem({ director }: Props) {
    const [openItem, setOpenItem] = useState<string | undefined>("");
    const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);

    const directorKybHistories = director?.history.history;
    const historyStatus = director?.history.status ?? "";

    const firstName = director.full_name.split(" ")[0];
    const lastName = director.full_name.split(" ")[1];

    const handleFeedbackModalVisibility = (status: boolean) =>
        setFeedbackModalOpen(status);

    const history: KybHistory = useMemo(() => {
        if (historyStatus === "disputed" || historyStatus === "rejected") {
            const histories = directorKybHistories || [];
            return histories[histories.length - 1] || ({} as KybHistory);
        }
        return {} as KybHistory;
    }, [historyStatus]);

    const fullName = `${capitalizeFirstLetter(firstName)} ${capitalizeFirstLetter(lastName)}`;

    const dispatch = useAppDispatch();

    return (
        <Accordion
            type="single"
            collapsible
            value={openItem}
            onValueChange={setOpenItem}
        >
            <FeedbackModal
                isOpen={feedbackModalOpen}
                comments={history.reason || ""}
                handleModalVisibility={handleFeedbackModalVisibility}
            />
            <AccordionItem value="item-1">
                <AccordionTrigger className="h-[56px] cursor-pointer rounded-[10px] bg-[#FAFAFA] px-3.5 no-underline hover:no-underline focus:no-underline dark:border dark:border-[#45464b] dark:bg-[#000]">
                    <div className="flex w-full items-center justify-between">
                        {openItem ? (
                            <h2 className="m-0 font-medium text-[#181D27] dark:text-[#fff]">
                                Director’s Information
                            </h2>
                        ) : (
                            <h2
                                className="m-0 flex items-center gap-1.5 font-medium text-[#181D27] dark:text-[#fff]"
                                onClick={e => {
                                    e.stopPropagation(); // Prevent accordion toggle
                                }}
                            >
                                {fullName}

                                {director.is_ubo && <VerifiedTick />}

                                {historyStatus === "disputed" ||
                                historyStatus === "rejected" ? (
                                    <span
                                        className={`flex h-[24px] w-[24px] cursor-pointer items-center justify-center rounded-full border ${historyStatus === "disputed" ? "border-[#FEEE95] bg-[#FEFBE8] text-[#EAAA08]" : historyStatus === "rejected" ? "border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]" : ""} text-[12px]`}
                                        onClick={() =>
                                            setFeedbackModalOpen(true)
                                        }
                                    >
                                        1
                                    </span>
                                ) : null}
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
                <AccordionContent className="flex w-full flex-col gap-4 border border-t-0 border-[#E9EAEB] px-3 py-3 dark:border-[#45464b]">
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

                    <KybInfoItem
                        name="ID Number"
                        value={director?.valid_id_number || "-"}
                    />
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
