import {
    useDeleteEntityWithSharesMutation,
    useFetchSingleEntityWithSharesQuery,
    useResubmitEntityWithSharesMutation,
    useSubmitEntityWithSharesMutation,
} from "@/apiSlices/kyb/kybAPISlice";
import { useState } from "react";
import { useFormik } from "formik";
import { defaultEntity, validationSchema } from "./validationSchema";
import { APIStatus } from "@/types";
import { toast } from "react-toastify";
import { countryCodeToNameMap, countryNameToCodeMap } from "@/constants/maps";
import { useAppDispatch } from "@/redux/hook";
import {
    updateDirectorsInfoActiveTab,
    updateDirectorsInfoKybEditMode,
} from "@/redux/kyb/kybSlice";

interface Params {
    entityId: string;
}

const useSingleEntitySharesController = ({ entityId }: Params) => {
    const [loading, setLoading] = useState(false);
    const [deletionSuccessful, setDeletionSuccessful] = useState(false);
    const [confirmModal, setConfirmModal] = useState(false);

    const dispatch = useAppDispatch();

    const [submitEntityWithShares, { isLoading: submittingLoading }] =
        useSubmitEntityWithSharesMutation();

    const [resubmitEntityWithShares, { isLoading: resubmittingLoading }] =
        useResubmitEntityWithSharesMutation();

    const handleConfirmModalVisibility = (status: boolean) => {
        setConfirmModal(status);
    };

    const { data: singleEntity, isFetching } =
        useFetchSingleEntityWithSharesQuery(
            {
                entity_id: entityId,
            },
            {
                skip: !entityId,
            },
        );

    const [deleteEntityWithShares, { isLoading: deleteEntityLoading }] =
        useDeleteEntityWithSharesMutation();

    const singleEntityWithSharesValues = useFormik({
        initialValues:
            singleEntity !== undefined
                ? {
                      id: singleEntity.id,
                      business_id: singleEntity.business_id,
                      name: singleEntity.name,
                      address: singleEntity.address,
                      country_of_incorporation:
                          countryCodeToNameMap[
                              singleEntity.country_of_incorporation
                          ],
                      country_of_operation:
                          countryCodeToNameMap[
                              singleEntity.country_of_operation
                          ],
                      incorporation_number: singleEntity.incorporation_number,
                      incorporation_date: singleEntity.incorporation_date,
                      postal_code: singleEntity.postal_code,
                      shares_held: singleEntity.shares_held,
                      status: singleEntity.status,
                      incorporation_certificate_url:
                          singleEntity.incorporation_certificate_url,
                      shareholding_details_url:
                          singleEntity.shareholding_details_url,
                      state: singleEntity.state
                          ? `${singleEntity.state} State`
                          : "",
                      pep: singleEntity.pep ? "yes" : "no",
                      incorporation_certificate:
                          singleEntity.incorporation_certificate || null,
                      shareholding_details:
                          singleEntity.shareholding_details || null,
                  }
                : defaultEntity,
        validationSchema,
        enableReinitialize: true,
        onSubmit: async values => {
            const formData = new FormData();
            const incorporationCertificateFile =
                singleEntity?.incorporation_certificate as File;
            const shareholdingFile = singleEntity?.shareholding_details as File;

            const isPep = values.pep.toLowerCase() === "yes" ? true : false;

            formData.append("name", values.name);
            formData.append("address", values.address);
            formData.append(
                "incorporation_date",
                values.incorporation_date.split("T")[0],
            );
            formData.append(
                "country_of_incorporation",
                countryNameToCodeMap[values.country_of_incorporation],
            );
            formData.append(
                "country_of_operation",
                countryNameToCodeMap[values.country_of_operation],
            );
            formData.append("state", values.state.replace("State", "").trim());
            formData.append(
                "incorporation_number",
                values.incorporation_number,
            );
            formData.append("postal_code", values.postal_code);
            formData.append("shares_held", String(values.shares_held));
            formData.append("pep", String(isPep));
            const incorporationFile = values.incorporation_certificate
                ? values.incorporation_certificate
                : incorporationCertificateFile;
            formData.append("incorporation_certificate", incorporationFile);
            const shareholdingCertificateFile = values.shareholding_details
                ? values.shareholding_details
                : shareholdingFile;
            formData.append(
                "shareholding_details",
                shareholdingCertificateFile,
            );

            entityId !== "" && formData.append("entity_id", entityId);

            const mutation =
                entityId !== ""
                    ? resubmitEntityWithShares
                    : submitEntityWithShares;

            try {
                setLoading(true);
                const response = await mutation(formData).unwrap();
                if (response.status === APIStatus.Success) {
                    setLoading(false);
                    setConfirmModal(true);
                    dispatch(updateDirectorsInfoKybEditMode(false));
                    dispatch(updateDirectorsInfoActiveTab("bio-verification"));
                }
            } catch (error: any) {
                setLoading(false);
                toast.error(error.data.message);
            }
        },
    });

    const removeEntity = async (entityId: string) => {
        if (entityId !== "") {
            await deleteEntityWithShares({
                entity_id: entityId,
            }).unwrap();
            setDeletionSuccessful(true);
        } else {
        }
    };

    return {
        singleEntityWithSharesValues,
        loading,
        confirmModal,
        deletionSuccessful,
        deleteEntityLoading,
        handleConfirmModalVisibility,
        removeEntity,
        isFetching,
    };
};

export default useSingleEntitySharesController;
