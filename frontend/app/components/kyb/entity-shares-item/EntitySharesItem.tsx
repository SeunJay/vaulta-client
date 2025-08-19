import { useMemo, useState } from "react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { useAppDispatch } from "@/redux/hook";
import {
    updatedActiveEntityId,
    updateDirectorsInfoKybEditMode,
} from "@/redux/kyb/kybSlice";
import EditIcon from "@/components/svg_components/EditIcon";
import KybInfoItem from "../kyb-info/KybInfoItem";
import { capitalizeFirstLetter, formatDateAsText } from "@/lib/utils";
import { DefaultEntity } from "../directors-info/entity-shares/validationSchema";
import PreviewKybDoc from "../preview-kyb-doc/PreviewKybDoc";
import { KybHistory } from "@/types/business";
import FeedbackModal from "@/components/modals/kyb/FeedbackModal";

interface Props {
    entity: DefaultEntity;
}

export default function EntitySharesItem({ entity }: Props) {
    const [openItem, setOpenItem] = useState<string | undefined>("");
    const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);

    const entityKybHistories = entity?.history.history;
    const historyStatus = entity?.history.status ?? "";

    const handleFeedbackModalVisibility = (status: boolean) =>
        setFeedbackModalOpen(status);

    const firstName = entity.name.split(" ")[0];
    const lastName = entity.name.split(" ")[1];

    const fullName = `${capitalizeFirstLetter(firstName)} ${capitalizeFirstLetter(lastName)}`;

    const dispatch = useAppDispatch();

    const history: KybHistory = useMemo(() => {
        if (historyStatus === "disputed" || historyStatus === "rejected") {
            const histories = entityKybHistories || [];
            return histories[histories.length - 1] || ({} as KybHistory);
        }
        return {} as KybHistory;
    }, [historyStatus]);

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
                                Add Entity with 25% Shares or More
                            </h2>
                        ) : (
                            <div className="flex items-center gap-3">
                                <h2
                                    className="m-0 flex items-center gap-1.5 font-medium text-[#181D27] dark:text-[#fff]"
                                    onClick={e => {
                                        e.stopPropagation(); // Prevent accordion toggle
                                    }}
                                >
                                    {fullName}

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

                                <span className="flex h-[22px] w-auto items-center justify-center rounded-[13px] border px-1.5 py-0.5 text-[11px] font-medium text-[#414651] dark:border dark:border-gray-300 dark:text-[#fff]">
                                    {entity.shares_held}%
                                </span>
                            </div>
                        )}

                        {openItem ? (
                            <>
                                {entity.status !== "approved" && (
                                    <span
                                        className="flex cursor-pointer items-center gap-1.5"
                                        onClick={() => {
                                            dispatch(
                                                updatedActiveEntityId(
                                                    entity.id,
                                                ),
                                            );
                                            dispatch(
                                                updateDirectorsInfoKybEditMode(
                                                    true,
                                                ),
                                            );
                                        }}
                                    >
                                        <EditIcon strokeColor="#A15C07" />
                                        <span className="text-[14px] font-medium text-[#CA8504]">
                                            Edit
                                        </span>
                                    </span>
                                )}
                            </>
                        ) : (
                            <span
                                className={`flex h-[22px] w-auto items-center justify-center rounded-[10px] border ${entity.status === "approved" ? "border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]" : entity.status === "rejected" ? "border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]" : entity.status === "in-review" ? "border-[#FEDF89] bg-[#FFFAEB] text-[#B54708]" : ""} px-1.5 text-[12px]`}
                            >
                                {capitalizeFirstLetter(entity.status)}
                            </span>
                        )}
                    </div>
                </AccordionTrigger>
                <AccordionContent className="flex w-full flex-col gap-4 border border-t-0 border-[#E9EAEB] px-3 py-3 dark:border-[#45464b]">
                    <KybInfoItem
                        name="Name"
                        value={
                            `${capitalizeFirstLetter(firstName)} ${capitalizeFirstLetter(lastName)}` ||
                            "-"
                        }
                    />
                    <KybInfoItem
                        name="Incorporation Number"
                        value={entity?.incorporation_number || "-"}
                    />
                    <KybInfoItem
                        name="Incorporation Date"
                        value={
                            entity.incorporation_date
                                ? formatDateAsText(entity.incorporation_date)
                                : ""
                        }
                    />

                    <KybInfoItem
                        name="Shareholding (%)"
                        value={
                            entity.shares_held ? `${entity?.shares_held}%` : ""
                        }
                    />
                    <KybInfoItem
                        name="Country of Incorporation"
                        value={entity?.country_of_incorporation || "-"}
                        isCountry
                    />
                    <KybInfoItem
                        name="Country of Operation"
                        value={entity?.country_of_operation || "-"}
                        isCountry
                    />
                    <KybInfoItem
                        name="Address"
                        value={entity?.address || "-"}
                    />
                    <KybInfoItem name="State" value={entity?.state || "-"} />
                    <KybInfoItem
                        name="Postal Code"
                        value={entity?.postal_code || "-"}
                    />
                    <KybInfoItem
                        name="Postal Code"
                        value={entity?.postal_code || "-"}
                    />
                    <PreviewKybDoc
                        name="Incorporation Certificate"
                        value={entity?.incorporation_certificate_url || ""}
                        documentType={""}
                        uploadSignoffStatus={true}
                    />
                    <PreviewKybDoc
                        name="Shareholding Details"
                        value={entity?.shareholding_details_url || ""}
                        documentType={""}
                        uploadSignoffStatus={true}
                    />
                    <KybInfoItem
                        name="Politically Exposed Person (PEP)"
                        value={
                            entity?.pep
                                ? `${capitalizeFirstLetter(entity?.pep)}`
                                : "-"
                        }
                    />
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    );
}
