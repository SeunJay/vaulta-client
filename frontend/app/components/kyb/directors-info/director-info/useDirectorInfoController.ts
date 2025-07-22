import { useFormik } from "formik";
import { useEffect, useMemo, useState } from "react";
import * as Yup from "yup";

import {
    useDeleteDirectorInfoMutation,
    useFetchAllDirectorsQuery,
} from "@/apiSlices/kyb/kybAPISlice";
import { useParams } from "next/navigation";
import { useFetchBusinessQuery } from "@/apiSlices/business/businessAPISlice";
import { fetchFileFromUrl, getCountryByPhoneNumber } from "@/lib/utils";
import { defaultDirector, validationSchema } from "./validationSchema";
import { toast } from "react-toastify";
import { countryCodeToNameMap } from "@/constants/maps";
import { FormattedDirector } from "@/types/business";

const useDirectorInfoController = () => {
    const params = useParams();
    const id = params.id as string;
    const [files, setFiles] = useState<File[][]>([]);

    const { data: businessInfo } = useFetchBusinessQuery(null);
    const { data: businessDirectors, isFetching } =
        useFetchAllDirectorsQuery(null);

    const fetchFiles = async (directors: FormattedDirector[]) => {
        if (directors.length == 0) return;
        try {
            const docsPromises = await Promise.all(
                directors.flatMap(async item => {
                    const valid_id_file = await fetchFileFromUrl(
                        item.valid_id_url,
                    );
                    const proof_of_address_file = await fetchFileFromUrl(
                        item.proof_of_address_url,
                    );

                    return [valid_id_file, proof_of_address_file].filter(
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

    const [deleteDirectorInfo, { isLoading: deleteDirectorLoading }] =
        useDeleteDirectorInfoMutation();

    const kybStatus =
        businessInfo?.data?.kyb?.directors_information?.directors_info
            ?.status || "";

    const isSignedOff =
        businessInfo?.data?.kyb?.directors_information?.signed_off || false;

    // Derived state using useMemo for optimization
    const directors = businessDirectors?.directors || [];

    const areAllApproved = useMemo(
        () => directors.every(director => director.status === "approved"),
        [directors],
    );

    const dobs = useMemo(
        () => directors.map(d => new Date(d.date_of_birth)),
        [directors],
    );
    const countryPhoneNumbers = useMemo(
        () => directors.map(d => getCountryByPhoneNumber(d.phone_number) ?? ""),
        [directors],
    );

    // useMemo(async () => await fetchFiles(directors), [directors]);
    useEffect(() => {
        let isMounted = true;

        const runFetch = async () => {
            try {
                const docsPromises = await Promise.all(
                    directors.flatMap(async item => {
                        const valid_id_file = await fetchFileFromUrl(
                            item.valid_id_url,
                        );
                        const proof_of_address_file = await fetchFileFromUrl(
                            item.proof_of_address_url,
                        );
                        return [valid_id_file, proof_of_address_file].filter(
                            (file): file is File => file !== null,
                        );
                    }),
                );

                if (isMounted) {
                    setFiles(docsPromises.filter(Boolean));
                }
            } catch (error) {
                console.log(error);
            }
        };

        if (directors.length > 0) {
            runFetch();
        }

        return () => {
            isMounted = false;
        };
    }, [directors]);

    const directorInfoValues = useFormik({
        initialValues: {
            directors:
                businessDirectors?.directors !== undefined &&
                businessDirectors?.directors?.length > 0
                    ? businessDirectors.directors.map(director => ({
                          ...director,
                          country_of_residence:
                              countryCodeToNameMap[
                                  director.country_of_residence
                              ] ?? "",
                          citizenship:
                              countryCodeToNameMap[director.citizenship] ?? "",
                          phone_number:
                              director.phone_number.replace("+", "") ?? "",
                          state: director.state ?? "",
                          city: director.city ?? "",
                          valid_id_file: null,
                          proof_of_address_file: null,
                          status: director.status,
                      }))
                    : [defaultDirector],
        },
        validationSchema: Yup.object({
            directors: Yup.array().of(validationSchema),
        }),
        enableReinitialize: true, // Allows the form to update when businessDirectors changes
        onSubmit: values => {},
    });

    const addNewDirectorInfoSet = () => {
        directorInfoValues.setValues(prev => ({
            ...prev,
            directors: [...prev.directors, { ...defaultDirector }],
        }));
    };

    const removeDirectorInfoSet = async (index: number, directorId: string) => {
        if (directorId !== "") {
            await deleteDirectorInfo({
                director_id: directorId,
            }).unwrap();

            toast.success("Director info deleted successfully", {
                position: "top-right",
            });
        } else {
            directorInfoValues.setValues(prev => ({
                ...prev,
                directors: prev.directors.filter((_, i) => i !== index),
            }));
        }
    };

    return {
        kybStatus,
        directorInfoValues,
        dobs,
        countryPhoneNumbers,
        addNewDirectorInfoSet,
        removeDirectorInfoSet,
        areAllApproved,
        deleteDirectorLoading,
        isSignedOff,
        files,
        isFetching,
        directors,
    };
};

export default useDirectorInfoController;
