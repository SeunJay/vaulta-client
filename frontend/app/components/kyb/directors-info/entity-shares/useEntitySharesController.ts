import { useFormik } from "formik";
import { useEffect, useMemo, useState } from "react";
import * as Yup from "yup";

import {
    useDeleteEntityWithSharesMutation,
    useFetchAllEntitiesWithSharesQuery,
} from "@/apiSlices/kyb/kybAPISlice";
import { useFetchBusinessQuery } from "@/apiSlices/business/businessAPISlice";
import { defaultEntity, validationSchema } from "./validationSchema";
import { toast } from "react-toastify";
import { countryCodeToNameMap } from "@/constants/maps";
import { fetchFileFromUrl } from "@/lib/utils";
import { FormattedEntity } from "@/types/business";

const useEntitySharesController = () => {
    const [areAllApproved, setAreAllApproved] = useState(false);
    const [kybStatus, setKybStatus] = useState("");
    const [files, setFiles] = useState<File[][]>([]);

    const { data: businessInfo } = useFetchBusinessQuery(null);
    const { data: businessEntities, isFetching } =
        useFetchAllEntitiesWithSharesQuery(null);

    const entitiesWithShares = businessEntities?.entities || [];

    const isSignedOff =
        businessInfo?.data?.kyb?.directors_information?.signed_off || false;

    const entityApprovals = useMemo(() => {
        if (businessEntities?.entities) {
            return businessEntities.entities.map(
                entity => entity.history.status,
            );
        }
        return [];
    }, [businessEntities]);

    const [deleteEntityWithShares, { isLoading: deleteEntityLoading }] =
        useDeleteEntityWithSharesMutation();

    useEffect(() => {
        if (
            businessInfo?.data?.kyb?.directors_information?.entities_with_shares
                ?.status
        ) {
            setKybStatus(
                businessInfo.data.kyb.directors_information.entities_with_shares
                    .status,
            );
        } else {
            setKybStatus("");
        }
    }, [businessInfo]);

    const fetchFiles = async (entities: FormattedEntity[]) => {
        if (entities.length == 0) return;
        try {
            const docsPromises = await Promise.all(
                entities.flatMap(async item => {
                    const incorporationFile = await fetchFileFromUrl(
                        item.incorporation_certificate_url,
                    );
                    const shareholdingFile = await fetchFileFromUrl(
                        item.shareholding_details_url,
                    );

                    return [shareholdingFile, incorporationFile].filter(
                        (file): file is File => file !== null,
                    );
                }),
            );

            const docs = docsPromises.filter(Boolean);
            setFiles(docs);
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        if (businessEntities?.entities) {
            const areAllApproved = businessEntities.entities.every(
                entity => entity.history.status === "approved",
            );
            fetchFiles(businessEntities.entities);
            setAreAllApproved(areAllApproved);
        }
    }, [businessEntities]);

    const entityWithSharesValues = useFormik({
        initialValues: {
            entities:
                businessEntities?.entities !== undefined &&
                businessEntities?.entities?.length > 0
                    ? businessEntities?.entities.map(entity => ({
                          id: entity.id,
                          business_id: entity.business_id,
                          name: entity.name,
                          address: entity.address,
                          country_of_incorporation:
                              countryCodeToNameMap[
                                  entity.country_of_incorporation
                              ],
                          country_of_operation:
                              countryCodeToNameMap[entity.country_of_operation],
                          incorporation_number: entity.incorporation_number,
                          incorporation_date: entity.incorporation_date,
                          postal_code: entity.postal_code,
                          shares_held: entity.shares_held,
                          status: entity.status,
                          incorporation_certificate_url:
                              entity.incorporation_certificate_url,
                          shareholding_details_url:
                              entity.shareholding_details_url,
                          state: entity.state ?? "",
                          pep: entity.pep ? "yes" : "no",
                          incorporation_certificate: null,
                          shareholding_details: null,
                          history: entity.history,
                      }))
                    : [defaultEntity],
        },
        validationSchema: Yup.object({
            entities: Yup.array().of(validationSchema),
        }),
        enableReinitialize: true, // Allows the form to update when businessDirectors changes
        onSubmit: values => {},
    });

    const addNewEntitySet = () => {
        entityWithSharesValues.setValues(prev => ({
            ...prev,
            entities: [...prev.entities, { ...defaultEntity }],
        }));
    };

    const removeEntitySet = async (index: number, entityId: string) => {
        if (entityId !== "") {
            await deleteEntityWithShares({
                entity_id: entityId,
            }).unwrap();

            toast.success("Entity with shares deleted successfully", {
                position: "top-right",
            });
        } else {
            entityWithSharesValues.setValues(prev => ({
                ...prev,
                entities: prev.entities.filter((_, i) => i !== index),
            }));
        }
    };

    return {
        kybStatus,
        entityWithSharesValues,
        areAllApproved,
        addNewEntitySet,
        removeEntitySet,
        deleteEntityLoading,
        isSignedOff,
        files,
        entityApprovals,
        isFetching,
        entitiesWithShares,
    };
};

export default useEntitySharesController;
