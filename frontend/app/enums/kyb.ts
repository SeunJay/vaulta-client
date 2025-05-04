export enum KybDocuments {
    CertificateOfIncorporation = "certificate-of-incorporation",
    RegulatoryLicenseOfOperation = "regulatory-license-of-operation",
    CertificateCopyOfMemorandum = "certificate-copy-of-memorandum",
    ProofOfBusinessAddress = "proof-of-business-address",
    ShareholdingStructure = "shareholding-holding-structure",
    FinancialStatement = "financial-statement",
    SourceOfFunds = "source-of-funds",
    TaxIdentificationNumber = "tax-identification-number",
    AntiMoneyLaundering = "anti-money-laundering",
    WolfsbergQuestionnaire = "wolfsberg-questionnaire",
    Attestation = "attestation",
}

const documents = [
    {
        type: "certificate-of-incorporation",
        label: "Certificate Of Incorporation",
    },
    {
        type: "regulatory-license-of-operation",
        label: "Regulatory License of Operation",
    },
    {
        type: "certificate-copy-of-memorandum",
        label: "Certificate Copy Of Memorandum",
    },
    {
        type: "proof-of-business-address",
        label: "Proof Of Business Address",
    },
    {
        type: "shareholding-holding-structure",
        label: "Shareholding Structure",
    },
    {
        type: "financial-statement",
        label: "Financial Statement",
    },
    {
        type: "source-of-funds",
        label: "Source Of Funds",
    },
    {
        type: "tax-identification-number",
        label: "Tax Identification Number",
    },
    {
        type: "anti-money-laundering",
        label: "Anti Money Laundering Policy",
    },
    {
        type: "wolfsberg-questionnaire",
        label: "Wolfsberg Questionnaire",
    },
    {
        type: "attestation",
        label: "Attestation",
    },
];

const uploadedDocs = [
    {
        id: "69b9afe8-9110-477a-9050-28bfe2662749",
        business_id: "68dac238-7431-4841-8f99-d6afb0e9a561",
        document_type: "attestation",
        url: "https://vaulta-clients.s3.amazonaws.com/businesses/seunjay/documents/attestation-43a6d032-4950-4265-92c6-1339511961c1.pdf",
        created_at: "2025-03-29T13:06:28.729291Z",
        updated_at: "2025-03-29T13:06:28.729292Z",
    },
    {
        id: "38ffee14-b03c-45e5-a86b-aa1710dc583c",
        business_id: "68dac238-7431-4841-8f99-d6afb0e9a561",
        document_type: "wolfsberg-questionnaire",
        url: "https://vaulta-clients.s3.amazonaws.com/businesses/seunjay/documents/wolfsberg-questionnaire-d6c48dcc-0803-4d10-a1fc-8cb88d0848da.pdf",
        created_at: "2025-03-29T13:06:13.095952Z",
        updated_at: "2025-03-29T13:06:13.095952Z",
    },
    {
        id: "ce85f583-c173-44b8-b4b9-c5b401eb70ff",
        business_id: "68dac238-7431-4841-8f99-d6afb0e9a561",
        document_type: "anti-money-laundering",
        url: "https://vaulta-clients.s3.amazonaws.com/businesses/seunjay/documents/anti-money-laundering-d837255b-a2a1-4dc8-a44f-d633457e252d.jpg",
        created_at: "2025-03-29T13:06:02.226586Z",
        updated_at: "2025-03-29T13:06:02.226586Z",
    },
    {
        id: "12379cdf-e4fb-4453-a99f-83a35f45e465",
        business_id: "68dac238-7431-4841-8f99-d6afb0e9a561",
        document_type: "tax-identification-number",
        url: "https://vaulta-clients.s3.amazonaws.com/businesses/seunjay/documents/tax-identification-number-46f1dda6-3206-4395-921a-471ae606ba5f.jpg",
        created_at: "2025-03-29T13:05:46.479454Z",
        updated_at: "2025-03-29T13:05:46.479454Z",
    },
    {
        id: "60087f8b-23a5-492d-a384-a1fdcee3bbbe",
        business_id: "68dac238-7431-4841-8f99-d6afb0e9a561",
        document_type: "source-of-funds",
        url: "https://vaulta-clients.s3.amazonaws.com/businesses/seunjay/documents/source-of-funds-466e59c4-2c4c-45ec-b0b7-3d471da6629e.jpg",
        created_at: "2025-03-29T13:05:32.147613Z",
        updated_at: "2025-03-29T13:05:32.147613Z",
    },
    {
        id: "3a66a45d-1e40-4c1d-8865-663d81423e10",
        business_id: "68dac238-7431-4841-8f99-d6afb0e9a561",
        document_type: "financial-statement",
        url: "https://vaulta-clients.s3.amazonaws.com/businesses/seunjay/documents/financial-statement-033037cd-a87d-4427-8f31-72b3de21b334.jpg",
        created_at: "2025-03-29T13:04:54.940731Z",
        updated_at: "2025-03-29T13:04:54.940731Z",
    },
    {
        id: "6c24cde2-e33c-4148-a6aa-94ff25356d0d",
        business_id: "68dac238-7431-4841-8f99-d6afb0e9a561",
        document_type: "shareholding-holding-structure",
        url: "https://vaulta-clients.s3.amazonaws.com/businesses/seunjay/documents/shareholding-holding-structure-f9a546ab-a27a-4130-a2af-5286b04a419a.jpg",
        created_at: "2025-03-29T13:04:46.183019Z",
        updated_at: "2025-03-29T13:04:46.183019Z",
    },
    {
        id: "9e17b127-7ba4-46ab-af87-ece38a397c65",
        business_id: "68dac238-7431-4841-8f99-d6afb0e9a561",
        document_type: "proof-of-business-address",
        url: "https://vaulta-clients.s3.amazonaws.com/businesses/seunjay/documents/proof-of-business-address-aebb0ea0-08bf-452a-bbcf-ee8b3786de44.pdf",
        created_at: "2025-03-29T13:04:11.716208Z",
        updated_at: "2025-03-29T13:04:11.716208Z",
    },
    {
        id: "01c8af32-b597-4abc-8bd7-3b6d867514e0",
        business_id: "68dac238-7431-4841-8f99-d6afb0e9a561",
        document_type: "certificate-copy-of-memorandum",
        url: "https://vaulta-clients.s3.amazonaws.com/businesses/seunjay/documents/certificate-copy-of-memorandum-9313cd8c-7fd5-4359-82cd-d449802cf1fb.jpg",
        created_at: "2025-03-29T13:03:53.625249Z",
        updated_at: "2025-03-29T13:03:53.625249Z",
    },
    {
        id: "5baf1711-e23a-450d-837b-c6f3f0b6f48d",
        business_id: "68dac238-7431-4841-8f99-d6afb0e9a561",
        document_type: "regulatory-license-of-operation",
        url: "https://vaulta-clients.s3.amazonaws.com/businesses/seunjay/documents/regulatory-license-of-operation-8c1632d2-1581-4871-97f3-a383d7accb79.jpg",
        created_at: "2025-03-29T13:02:21.685374Z",
        updated_at: "2025-03-29T13:02:21.685374Z",
    },
];
