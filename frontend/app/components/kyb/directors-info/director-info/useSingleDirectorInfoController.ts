import { useFormik } from "formik";
import { useMemo, useState } from "react";
import {
    useFetchSingleDirectorQuery,
    useVerifyDirectorInfoMutation,
} from "@/apiSlices/kyb/kybAPISlice";
import { useParams } from "next/navigation";
import { toast } from "react-toastify";

import { APIStatus, BaseAPIResponse } from "@/types";
import {
    useSubmitDirectorInfoMutation,
    useResubmitDirectorInfoMutation,
    useDeleteDirectorInfoMutation,
} from "@/apiSlices/kyb/kybAPISlice";
import { defaultDirector, validationSchema } from "./validationSchema";

import { countryCodeToNameMap, countryNameToCodeMap } from "@/constants/maps";

interface Params {
    directorId: string;
}

const useSingleDirectorInfoController = ({ directorId }: Params) => {
    const params = useParams();
    const id = params.id as string;

    const [loading, setLoading] = useState(false);
    const [deletionSuccessful, setDeletionSuccessful] = useState(false);
    const [verifySuccessful, setVerifySuccessful] = useState(false);
    const [confirmModal, setConfirmModal] = useState(false);

    const { data: singleDirector, isFetching } = useFetchSingleDirectorQuery(
        {
            id,
            director_id: directorId,
        },
        {
            skip: !directorId,
        },
    );

    const [
        verifyBusinessDirectorInfo,
        { isLoading: verifyDirectorInfoLoading },
    ] = useVerifyDirectorInfoMutation();

    const initialFormValues = singleDirector
        ? {
              ...singleDirector,
              country_of_residence:
                  countryCodeToNameMap[singleDirector.country_of_residence] ??
                  "",
              citizenship:
                  countryCodeToNameMap[singleDirector.citizenship] ?? "",
              phone_number: singleDirector.phone_number?.startsWith("+")
                  ? singleDirector.phone_number
                  : `+${singleDirector.phone_number}`,
          }
        : defaultDirector;

    const initialValues = useMemo(() => {
        if (!singleDirector) return defaultDirector;

        return {
            ...singleDirector,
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
            let response: BaseAPIResponse;
            const formData = new FormData();

            const isPep = values.pep.toLowerCase() === "yes" ? true : false;
            formData.append("id", id);
            formData.append("title", values.title);
            formData.append("full_name", values.full_name);
            formData.append("email", values.email);
            formData.append("address", values.address);
            formData.append("gender", values.gender);
            formData.append("phone_number", values.phone_number);
            values.bvn !== "" && formData.append("bvn", values.bvn);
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
            formData.append("state", values.state);
            formData.append("postal_code", values.postal_code);
            formData.append("pep", isPep.toString());
            formData.append("shares", values.shares.toString());
            formData.append("is_ubo", String(values.is_ubo));
            formData.append("valid_id_number", values.valid_id_number);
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
                id,
                director_id: directorId,
            }).unwrap();

            if (response) {
                setDeletionSuccessful(true);
            }
        } else {
        }
    };

    const verifyDirectorInfo = async (director_id: string) => {
        try {
            const response = await verifyBusinessDirectorInfo({
                id,
                director_id,
            }).unwrap();
            setVerifySuccessful(true);
            if (response)
                toast.success("Director verified successfully", {
                    position: "top-right",
                });
        } catch (error: any) {
            setVerifySuccessful(false);
            toast.error(error.data.message);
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
        verifyDirectorInfoLoading,
        verifySuccessful,
        verifyDirectorInfo,
    };
};

export default useSingleDirectorInfoController;
