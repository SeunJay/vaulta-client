// hooks/usePaymentTabRenderer.ts

import { IAddBeneficiaryForm } from "../_partial/validationSchema";
import { paymentTabsConfig } from "../config/paymentTabsConfig";
import { CountryCode, CurrencyCode } from "../types/payment-tabs";
import { FormikProps } from "formik";

interface UsePaymentTabRendererParams {
    selectedCountry?: CountryCode | string;
    selectedCurrency?: CurrencyCode | string;
    addBeneficiaryForm: FormikProps<IAddBeneficiaryForm>;
    handlePaymentMethodChange: (method: string) => void;
}

export const usePaymentTabRenderer = ({
    selectedCountry,
    selectedCurrency,
    addBeneficiaryForm,
    handlePaymentMethodChange,
}: UsePaymentTabRendererParams) => {
    if (!selectedCountry || !selectedCurrency) return null;

    for (const {
        component: Component,
        props,
        conditions,
    } of paymentTabsConfig) {
        const countryMatch =
            !conditions?.country ||
            conditions.country.includes(selectedCountry as CountryCode);

        const currencyMatch =
            !conditions?.currency ||
            conditions.currency.includes(selectedCurrency as CurrencyCode);

        const excluded = conditions?.excludePairs?.some(
            ([country, currency]) =>
                country === selectedCountry && currency === selectedCurrency,
        );

        if (countryMatch && currencyMatch && !excluded) {
            return (
                <Component
                    addBeneficiaryFormik={addBeneficiaryForm}
                    handlePaymentMethodChange={handlePaymentMethodChange}
                    {...props}
                />
            );
        }
    }

    return null;
};
