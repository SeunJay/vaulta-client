import { useFetchBusinessQuery } from "@/apiSlices/business/businessAPISlice";
import {
    useFetchBiometricsInfoQuery,
    useResendBiometricsVerificationMutation,
    useSendBiometricsVerificationMutation,
} from "@/apiSlices/kyb/kybAPISlice";
import { useAppDispatch } from "@/redux/hook";
import { updatedBioVerificationInfo } from "@/redux/kyb/kybSlice";
import { APIStatus, BaseAPIResponse } from "@/types";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

const defaultBiometricsInfo = {
    first_name: "",
    last_name: "",
    email: "",
    city: "",
};

const validationSchema = Yup.object().shape({
    first_name: Yup.string().trim().required("First name is required"),
    last_name: Yup.string().trim().required("Last name is required"),
    email: Yup.string()
        .trim()
        .required("Email is required")
        .email("Email is invalid"),
    city: Yup.string().trim().required("City is required"),
});

const useBioVerificationController = () => {
    const [isBioData, setIsBioData] = useState(false);
    const [areAllApproved, setAreAllApproved] = useState(false);
    const [isDirectorInfoSignedOff, setIsDirectorInfoSignedOff] =
        useState(false);
    const [kybStatus, setKybStatus] = useState("");

    const router = useRouter();

    const dispatch = useAppDispatch();

    const { data: biometricsInfo, isFetching } =
        useFetchBiometricsInfoQuery(null);
    const { data: businessInfo } = useFetchBusinessQuery(null);

    const [sendBiometricsToken, { isLoading }] =
        useSendBiometricsVerificationMutation();

    const [resendBiometricsToken, { isLoading: resendBioTokenLoading }] =
        useResendBiometricsVerificationMutation();

    useEffect(() => {
        if (
            businessInfo?.data?.kyb?.directors_information
                ?.biometric_verification?.status
        ) {
            setKybStatus(
                businessInfo.data?.kyb.directors_information
                    ?.biometric_verification?.status,
            );

            setIsDirectorInfoSignedOff(
                businessInfo.data.kyb.directors_information.signed_off,
            );

            let directorInfoKybStages = Object.values(
                businessInfo?.data?.kyb?.directors_information,
            );

            directorInfoKybStages = [
                directorInfoKybStages[0],
                directorInfoKybStages[2],
            ]
                .slice(1, 3)
                .map(stage => stage?.status);

            setAreAllApproved(
                directorInfoKybStages.every(status => status === "approved"),
            );
        } else {
            setKybStatus("");
        }
    }, [businessInfo]);

    useEffect(() => {
        if (biometricsInfo !== undefined) {
            setIsBioData(true);
        } else {
            setIsBioData(false);
        }
    }, [biometricsInfo]);

    const biometricsFormValues = useFormik({
        initialValues:
            biometricsInfo !== undefined
                ? {
                      first_name: biometricsInfo.data.first_name ?? "",
                      last_name: biometricsInfo.data.last_name ?? "",
                      middle_name: biometricsInfo.data.middle_name ?? "",
                      email: biometricsInfo.data.email ?? "",
                      city: biometricsInfo.data.city ?? "",
                  }
                : defaultBiometricsInfo,
        validationSchema,
        enableReinitialize: true,
        onSubmit: async values => {
            let response: BaseAPIResponse;
            const payload = {
                first_name: values.first_name,
                last_name: values.first_name,
                email: values.email.trim(),
                city: values.city.trim(),
            };
            dispatch(updatedBioVerificationInfo(payload));
            try {
                const mutation = isBioData
                    ? resendBiometricsToken
                    : sendBiometricsToken;

                response = await mutation(payload).unwrap();
                if (response.status === APIStatus.Success) {
                    router.push("/bio-email-confirmation");
                }
            } catch (error: any) {
                toast.error(error.data.message);
            }
        },
    });

    return {
        biometricsFormValues,
        isBioData,
        kybStatus,
        areAllApproved,
        isDirectorInfoSignedOff,
        isFetching,
        businessInfo: businessInfo?.data,
        biometricsInfo,
        isLoading,
        resendBioTokenLoading,
    };
};

export default useBioVerificationController;
