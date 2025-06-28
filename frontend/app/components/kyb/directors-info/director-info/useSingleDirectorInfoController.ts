import { useFormik } from "formik";
import { useMemo, useState } from "react";
import { useFetchSingleDirectorQuery } from "@/apiSlices/kyb/kybAPISlice";
import { toast } from "react-toastify";

import { APIStatus } from "@/types";
import {
    useSubmitDirectorInfoMutation,
    useResubmitDirectorInfoMutation,
    useDeleteDirectorInfoMutation,
} from "@/apiSlices/kyb/kybAPISlice";
import { defaultDirector, validationSchema } from "./validationSchema";

import { countryCodeToNameMap, countryNameToCodeMap } from "@/constants/maps";
import {
    updateDirectorsInfoActiveTab,
    updateDirectorsInfoKybEditMode,
} from "@/redux/kyb/kybSlice";
import { useAppDispatch } from "@/redux/hook";
import { KybHistory } from "@/types/business";

interface Params {
    directorId: string;
}

const useSingleDirectorInfoController = ({ directorId }: Params) => {
    const [loading, setLoading] = useState(false);
    const [deletionSuccessful, setDeletionSuccessful] = useState(false);
    const [confirmModal, setConfirmModal] = useState(false);

    const dispatch = useAppDispatch();

    const { data: singleDirector, isFetching } = useFetchSingleDirectorQuery(
        {
            director_id: directorId,
        },
        {
            skip: !directorId,
        },
    );

    const directorKybHistories = singleDirector?.history.history;
    const historyStatus = singleDirector?.history.status ?? "";

    const history: KybHistory = useMemo(() => {
        if (historyStatus === "disputed" || historyStatus === "rejected") {
            const histories = directorKybHistories || [];
            return histories[histories.length - 1] || ({} as KybHistory);
        }
        return {} as KybHistory;
    }, [historyStatus, historyStatus]);

    const initialValues = useMemo(() => {
        if (!singleDirector) return defaultDirector;

        return {
            ...singleDirector,
            state: `${singleDirector.state} State`,
            country_of_residence:
                countryCodeToNameMap[singleDirector.country_of_residence] ?? "",
            citizenship: countryCodeToNameMap[singleDirector.citizenship] ?? "",
            phone_number: singleDirector.phone_number?.startsWith("+")
                ? singleDirector.phone_number
                : `+${singleDirector.phone_number}`,
        };
    }, [singleDirector]);

    const [submitDirectorInfo] = useSubmitDirectorInfoMutation();
    const [resubmitDirectorInfo] = useResubmitDirectorInfoMutation();

    const [deleteDirectorInfo, { isLoading: deleteDirectorLoading }] =
        useDeleteDirectorInfoMutation();

    const handleConfirmModalVisibility = (status: boolean) => {
        setConfirmModal(status);
    };

    const singleDirectorInfoValues = useFormik({
        initialValues,
        validationSchema,
        enableReinitialize: true,
        onSubmit: async values => {
            const formData = new FormData();

            const isPep = values.pep.toLowerCase() === "yes" ? true : false;
            formData.append("title", values.title);
            initialValues.first_name !== values.first_name &&
                formData.append("first_name", values.first_name);
            initialValues.last_name !== values.last_name &&
                formData.append("last_name", values.last_name);
            initialValues.email !== values.email &&
                formData.append("email", values.email);
            initialValues.address !== values.address &&
                formData.append("address", values.address);
            formData.append("gender", values.gender);
            initialValues.phone_number !== values.phone_number &&
                formData.append("phone_number", values.phone_number);
            initialValues.bvn !== values.bvn &&
                formData.append("bvn", values.bvn || "");
            // values.bvn !== "" && formData.append("bvn", values.bvn);
            formData.append(
                "date_of_birth",
                values.date_of_birth.split("T")[0],
            );
            formData.append(
                "country_of_residence",
                countryNameToCodeMap[values.country_of_residence],
            );
            formData.append(
                "citizenship",
                countryNameToCodeMap[values.citizenship],
            );
            formData.append("city", values.city);
            formData.append("state", values.state.replace("State", "").trim());
            formData.append("postal_code", values.postal_code);
            formData.append("pep", isPep.toString());
            formData.append("shares", values.shares.toString());
            formData.append("is_ubo", String(values.is_ubo));
            initialValues.valid_id_number !== values.valid_id_number &&
                formData.append("valid_id_number", values.valid_id_number);
            initialValues.valid_id_type !== values.valid_id_type &&
                formData.append("valid_id_type", values.valid_id_type);
            values.valid_id_file &&
                formData.append("valid_id_file", values.valid_id_file);
            values.proof_of_address_file &&
                formData.append(
                    "proof_of_address_file",
                    values.proof_of_address_file,
                );
            directorId !== "" && formData.append("directorId", directorId);

            const mutation =
                directorId !== "" ? resubmitDirectorInfo : submitDirectorInfo;

            try {
                setLoading(true);
                const response = await mutation(formData).unwrap();
                if (response.status === APIStatus.Success) {
                    setLoading(false);
                    setConfirmModal(true);
                    dispatch(updateDirectorsInfoKybEditMode(false));
                    dispatch(updateDirectorsInfoActiveTab("entity-shares"));
                }
            } catch (error: any) {
                setLoading(false);
                toast.error(error.data.message);
            }
        },
    });

    const removeDirectorInfo = async (directorId: string) => {
        if (directorId !== "") {
            const response = await deleteDirectorInfo({
                director_id: directorId,
            }).unwrap();

            if (response) {
                setDeletionSuccessful(true);
            }
        } else {
        }
    };

    return {
        singleDirectorInfoValues,
        removeDirectorInfo,
        loading,
        deleteDirectorLoading,
        confirmModal,
        deletionSuccessful,
        handleConfirmModalVisibility,
        isFetching,
        singleDirector,
        history,
        historyStatus,
    };
};

export default useSingleDirectorInfoController;
