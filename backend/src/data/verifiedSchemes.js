/**
 * Backend-owned verified government scheme knowledge foundation (Milestone 5).
 *
 * Every factual record below was grounded against official government portals
 * consulted on 2026-12-29. No invented schemes, benefits, deadlines, or URLs.
 * Note: Public portals listed here do NOT expose public citizen submission APIs;
 * SheWorks AI provides guidance and external official links only.
 *
 * Supported verificationStatus values:
 * - 'verified'     : Grounded in official portal guidelines; safe for confirmed info
 * - 'needs_review' : Official portal exists, but full programme rules need direct circular review
 * - 'inactive'     : Retired or closed scheme (excluded from confirmed listings)
 */

export const VERIFIED_SCHEMES = Object.freeze([
  {
    id: 'pm-vishwakarma',
    officialName: 'PM Vishwakarma Scheme',
    department: 'Ministry of Micro, Small and Medium Enterprises (MSME), Government of India',
    geography: 'All India (including Andhra Pradesh)',
    targetBeneficiaries:
      'Traditional artisans and craftspeople working with hands and tools in 18 notified family-based traditional trades (including Tailor / Darzi).',
    purpose:
      'Provide recognition, skill upgradation, toolkit support, collateral-free concessional enterprise loans, digital transaction incentives, and marketing support to traditional artisans.',
    benefits: [
      'PM Vishwakarma Certificate and ID Card',
      'Basic training (5–7 days) and advanced training (15+ days) with ₹500/day stipend',
      'Toolkit e-voucher incentive worth ₹15,000 at start of basic training',
      'Collateral-free enterprise loan: up to ₹1 lakh (1st tranche, 18 months) and up to ₹2 lakh (2nd tranche, 30 months) at 5% concessional interest rate (with up to 8% government interest subvention)',
      'Digital transaction incentive of ₹1 per eligible transaction (up to 100 transactions/month)',
      'Quality certification, branding, and e-commerce onboarding support',
    ],
    eligibilityOverview:
      'Age 18+, self-employed in the unorganised sector in one of 18 listed traditional trades (such as Tailor/Darzi), one member per family, no government service in immediate family, and no similar credit-based central/state self-employment loan in the past 5 years.',
    eligibilityCriteria: [
      {
        id: 'age_18_plus',
        label: 'Age 18 years or older on registration date',
        publishedRule: 'The artisan or craftsperson must have completed 18 years of age on the date of registration.',
        inputType: 'boolean',
        expectedValue: true,
        required: true,
        sourceTitle: 'PM Vishwakarma Guidelines (via myScheme)',
        sourceUrl: 'https://www.myscheme.gov.in/schemes/pmv',
      },
      {
        id: 'traditional_trade',
        label: 'Engaged in one of the 18 notified traditional trades (e.g., Tailor / Darzi)',
        publishedRule:
          'Must work with hands and tools in a family-based traditional trade on a self-employment basis in the unorganised sector (includes Tailor / Darzi, Basket/Mat/Coir Weaver, Potter, Weaver/Garland Maker, etc.).',
        inputType: 'boolean',
        expectedValue: true,
        required: true,
        sourceTitle: 'PM Vishwakarma Official Portal',
        sourceUrl: 'https://pmvishwakarma.gov.in',
      },
      {
        id: 'no_govt_service_family',
        label: 'Neither applicant nor immediate family member is in government service',
        publishedRule:
          'A person in government service and their immediate family members (spouse and unmarried children) are excluded.',
        inputType: 'boolean',
        expectedValue: true,
        required: true,
        sourceTitle: 'PM Vishwakarma Guidelines (via myScheme)',
        sourceUrl: 'https://www.myscheme.gov.in/schemes/pmv',
      },
      {
        id: 'no_recent_govt_loan',
        label: 'No similar central/state credit-based self-employment loan in the past 5 years',
        publishedRule:
          'Applicant should not have availed loans under similar credit-based self-employment schemes (such as PMEGP, PM SVANidhi, or MUDRA) in the past 5 years.',
        inputType: 'boolean',
        expectedValue: true,
        required: true,
        sourceTitle: 'PM Vishwakarma Guidelines (via myScheme)',
        sourceUrl: 'https://www.myscheme.gov.in/schemes/pmv',
      },
      {
        id: 'one_per_family',
        label: 'Only one member of the family (spouse & unmarried children) is applying',
        publishedRule: 'Registration and benefits are restricted to one member per family.',
        inputType: 'boolean',
        expectedValue: true,
        required: true,
        sourceTitle: 'PM Vishwakarma Official Portal',
        sourceUrl: 'https://pmvishwakarma.gov.in',
      },
    ],
    exclusions: [
      'Persons in government service and their immediate family members.',
      'Applicants who availed PMEGP, PM SVANidhi, or MUDRA loans within the past 5 years.',
      'Second member from the same family unit (husband, wife, unmarried children).',
    ],
    requiredDocuments: [
      {
        id: 'aadhaar',
        name: 'Aadhaar Card',
        notes: 'Used for identity verification and biometric authentication at CSC.',
      },
      {
        id: 'aadhaar_mobile',
        name: 'Mobile number linked with Aadhaar',
        notes: 'Required for OTP verification during registration.',
      },
      {
        id: 'bank_details',
        name: 'Bank Account Details',
        notes: 'Savings/current account details for stipend, loan, and digital incentive transfers.',
      },
      {
        id: 'ration_card',
        name: 'Ration Card (or Aadhaar of all family members)',
        notes: 'Used to verify family unit details.',
        alternative: 'Aadhaar details of all family members if Ration Card is unavailable.',
      },
    ],
    applicationProcedure: [
      {
        id: 'pmv-1',
        title: 'Visit the official portal or nearest Common Service Centre (CSC)',
        detail: 'Registration is free of cost and completed via biometric authentication at a CSC/VLE.',
        channel: 'service_centre',
        officialUrl: 'https://pmvishwakarma.gov.in',
      },
      {
        id: 'pmv-2',
        title: 'Verify mobile number and Aadhaar',
        detail: 'Enter Aadhaar-linked mobile number for OTP and complete biometric e-KYC.',
        channel: 'service_centre',
      },
      {
        id: 'pmv-3',
        title: 'Submit trade, family, and bank account details',
        detail: 'Select the eligible traditional trade (for example, Tailor / Darzi) and provide Ration Card or family details.',
        channel: 'service_centre',
      },
      {
        id: 'pmv-4',
        title: 'Await multi-tier verification',
        detail: 'Applications are verified by Gram Panchayat/Urban Local Body and District-level authorities.',
        channel: 'office',
      },
    ],
    officialApplicationUrl: 'https://pmvishwakarma.gov.in',
    officialSourceUrl: 'https://www.myscheme.gov.in/schemes/pmv',
    officialSourceTitle: 'PM Vishwakarma Portal & myScheme Official Guidelines',
    lastVerified: '2026-12-29',
    reviewDueDate: '2027-03-29',
    verificationStatus: 'verified',
    keywords: [
      'vishwakarma', 'tailor', 'tailoring', 'darzi', 'artisan', 'craft', 'sewing',
      'toolkit', 'stitching', 'కుట్టుపని', 'టైలరింగ్', 'విశ్వకర్మ', 'కుట్టు', 'दर्जी', 'विश्वकर्मा', 'सिलाई',
    ],
  },
  {
    id: 'pmmy-mudra',
    officialName: 'Pradhan Mantri MUDRA Yojana (PMMY)',
    department: 'Department of Financial Services, Ministry of Finance / MUDRA Ltd., Government of India',
    geography: 'All India (including Andhra Pradesh)',
    targetBeneficiaries:
      'Non-corporate, non-farm micro and small enterprises in manufacturing, trading, services, and allied agricultural activities (such as pickles, snacks, tailoring, retail).',
    purpose:
      'Facilitate institutional credit without requiring large corporate structures across four growth stages: Shishu, Kishore, Tarun, and Tarun Plus.',
    benefits: [
      'Shishu: Loans up to ₹50,000 for starting-stage micro enterprises',
      'Kishore: Loans from ₹50,001 to ₹5 lakh for expanding businesses',
      'Tarun: Loans from ₹5,00,001 to ₹10 lakh for established businesses',
      'Tarun Plus: Loans from ₹10,00,001 to ₹20 lakh for borrowers who previously availed and successfully repaid a Tarun loan',
    ],
    eligibilityOverview:
      'Non-farm income-generating micro enterprise (manufacturing, trading, services, or allied agriculture) with no bank/institution loan default. Tarun Plus additionally requires a previously repaid Tarun loan.',
    eligibilityCriteria: [
      {
        id: 'non_farm_enterprise',
        label: 'Business is a non-corporate, non-farm income-generating enterprise',
        publishedRule:
          'Covers manufacturing, trading, services (e.g., food processing, pickles, snacks, tailoring, small retail), and allied agriculture activities.',
        inputType: 'boolean',
        expectedValue: true,
        required: true,
        sourceTitle: 'MUDRA / JanSamarth Official Guidelines',
        sourceUrl: 'https://www.mudra.org.in',
      },
      {
        id: 'no_default_history',
        label: 'No loan default with any bank or financial institution',
        publishedRule: 'Applicant must not be a defaulter to any bank or financial institution.',
        inputType: 'boolean',
        expectedValue: true,
        required: true,
        sourceTitle: 'JanSamarth PMMY Official Eligibility',
        sourceUrl: 'https://www.jansamarth.in',
      },
      {
        id: 'applying_tarun_plus',
        label: 'Applying specifically for the Tarun Plus category (above ₹10 lakh up to ₹20 lakh)?',
        publishedRule:
          'Only needed to determine whether the extra Tarun Plus prior-repayment rule applies.',
        inputType: 'boolean',
        expectedValue: null, // Informational gate — does not disqualify non-Tarun-Plus applicants
        required: false,
        isGate: true,
        sourceTitle: 'PIB / Official Tarun Plus Announcement',
        sourceUrl: 'https://www.mudra.org.in',
      },
      {
        id: 'prior_tarun_repaid',
        label: 'Previously availed and successfully repaid a MUDRA Tarun loan',
        publishedRule:
          'Tarun Plus (₹10 lakh – ₹20 lakh) is restricted to entrepreneurs who previously availed and successfully repaid a Tarun loan.',
        inputType: 'boolean',
        expectedValue: true,
        required: true,
        appliesWhen: { field: 'applying_tarun_plus', equals: true },
        sourceTitle: 'PIB / Official Tarun Plus Guidelines',
        sourceUrl: 'https://www.mudra.org.in',
      },
    ],
    exclusions: [
      'Applicants who are in default to any bank or financial institution.',
      'Tarun Plus category excludes first-time borrowers who have not repaid a prior Tarun loan.',
    ],
    requiredDocuments: [
      {
        id: 'kyc_id',
        name: 'Proof of Identity (KYC)',
        notes: 'Aadhaar Card, Voter ID, PAN Card, Passport, or Driving License (exact lender list varies).',
      },
      {
        id: 'address_proof',
        name: 'Proof of Address',
        notes: 'Recent electricity/water bill, property tax receipt, voter ID, or valid rent agreement.',
      },
      {
        id: 'business_proof',
        name: 'Business Identity / Address Proof',
        notes: 'Udyam Registration, local license, GST registration, or trade license if applicable.',
      },
      {
        id: 'bank_statements',
        name: 'Bank account statements (typically 6–12 months)',
        notes: 'Required by many lending institutions depending on loan tier.',
      },
      {
        id: 'photos',
        name: 'Passport-size photographs',
        notes: 'Of the applicant(s).',
      },
      {
        id: 'tarun_noc',
        name: 'Prior Tarun loan closure / NOC (only for Tarun Plus)',
        notes: 'Required only if applying for ₹10 lakh – ₹20 lakh Tarun Plus tier.',
      },
    ],
    applicationProcedure: [
      {
        id: 'pmmy-1',
        title: 'Choose loan category based on actual business need',
        detail: 'Shishu (≤ ₹50,000), Kishore (₹50,001–₹5L), Tarun (₹5L–₹10L), or Tarun Plus (₹10L–₹20L).',
        channel: 'online',
      },
      {
        id: 'pmmy-2',
        title: 'Apply via JanSamarth / UdyamiMitra or visit a participating bank branch',
        detail: 'Submit KYC, business details, and lender-requested records directly to a bank, RRB, NBFC, or MFI.',
        channel: 'online',
        officialUrl: 'https://www.jansamarth.in',
      },
      {
        id: 'pmmy-3',
        title: 'Lender appraisal and sanction decision',
        detail: 'Final approval, interest rate, and sanction terms are decided solely by the lending institution.',
        channel: 'office',
      },
    ],
    officialApplicationUrl: 'https://www.jansamarth.in',
    officialSourceUrl: 'https://www.mudra.org.in',
    officialSourceTitle: 'Pradhan Mantri MUDRA Yojana & JanSamarth Official Portals',
    lastVerified: '2026-12-29',
    reviewDueDate: '2027-03-29',
    verificationStatus: 'verified',
    keywords: [
      'mudra', 'pmmy', 'shishu', 'kishore', 'tarun', 'loan', 'credit', 'pickle', 'pickles',
      'snacks', 'business', 'funding', 'capital', 'tailoring', 'కుట్టుపని', 'బిజినెస్', 'ముద్ర',
      'రుణం', 'లోన్', 'సహాయం', 'డబ్బు సహాయం', 'ఫండింగ్', 'मुद्रा', 'लोन', 'ऋण',
    ],
  },
  {
    id: 'pm-svanidhi',
    officialName: 'PM SVANidhi (PM Street Vendor’s AtmaNirbhar Nidhi)',
    department: 'Ministry of Housing and Urban Affairs (MoHUA), Government of India',
    geography: 'Urban Local Bodies (ULBs) & surrounding peri-urban/rural vendors vending within ULB limits',
    targetBeneficiaries:
      'Street vendors engaged in vending goods and services (including snacks/food stalls) in urban areas or peri-urban/rural vendors operating within ULB limits.',
    purpose:
      'Provide affordable, collateral-free working capital loans in progressive tranches and incentivize regular digital transactions.',
    benefits: [
      '1st tranche working capital loan: up to ₹10,000 (tenure up to 12 months)',
      '2nd tranche: up to ₹20,000 after timely repayment of 1st loan (tenure up to 18 months)',
      '3rd tranche: up to ₹50,000 after timely repayment of 2nd loan (tenure up to 36 months)',
      '7% per annum interest subsidy on timely or early repayment',
      'Digital transaction cashback incentive up to ₹100 per month',
    ],
    eligibilityOverview:
      'Street vendor selling goods or services within ULB limits with either a Certificate of Vending/ID card, ULB survey identification, or a Letter of Recommendation (LoR) from ULB/TVC.',
    eligibilityCriteria: [
      {
        id: 'street_vendor_ulb',
        label: 'Actively engaged as a street vendor within an Urban Local Body (ULB) area',
        publishedRule:
          'Covers vendors vending goods/services in urban areas, including surrounding peri-urban or rural vendors who vend within ULB limits.',
        inputType: 'boolean',
        expectedValue: true,
        required: true,
        sourceTitle: 'PM SVANidhi / JanSamarth Official Guidelines',
        sourceUrl: 'https://pmsvanidhi.mohua.gov.in',
      },
      {
        id: 'vendor_proof',
        label: 'Holds CoV / Vendor ID, ULB survey record, or Letter of Recommendation (LoR)',
        publishedRule:
          'Must possess a Certificate of Vending (CoV)/ID card from ULB, be identified in the ULB survey, or obtain a Letter of Recommendation (LoR) from ULB/Town Vending Committee.',
        inputType: 'boolean',
        expectedValue: true,
        required: true,
        sourceTitle: 'PM SVANidhi Official Portal',
        sourceUrl: 'https://pmsvanidhi.mohua.gov.in',
      },
    ],
    exclusions: [
      'Home-only businesses that do not vend within Urban Local Body limits are not covered under street vendor eligibility.',
    ],
    requiredDocuments: [
      {
        id: 'svanidhi_aadhaar',
        name: 'Aadhaar Card (with Aadhaar-linked mobile number)',
        notes: 'Mandatory for OTP verification and online e-KYC.',
      },
      {
        id: 'svanidhi_cov_lor',
        name: 'Certificate of Vending (CoV), Vendor ID Card, or Letter of Recommendation (LoR)',
        notes: 'Issued by the Urban Local Body (ULB) or Town Vending Committee (TVC).',
      },
      {
        id: 'svanidhi_bank',
        name: 'Bank Account Details (Passbook or cancelled cheque)',
        notes: 'Preferably Aadhaar-linked account for disbursal and subsidies.',
      },
    ],
    applicationProcedure: [
      {
        id: 'sv-1',
        title: 'Open the official PM SVANidhi portal',
        detail: 'Select "Apply for Loan" for the applicable tranche (₹10,000, ₹20,000, or ₹50,000).',
        channel: 'online',
        officialUrl: 'https://pmsvanidhi.mohua.gov.in',
      },
      {
        id: 'sv-2',
        title: 'Verify mobile number and complete Aadhaar e-KYC',
        detail: 'Use the mobile number linked to your Aadhaar card.',
        channel: 'online',
      },
      {
        id: 'sv-3',
        title: 'Fill vending profile and upload CoV / LoR details',
        detail: 'Select your preferred lending institution and submit directly on the portal (or via CSC/ULB desk).',
        channel: 'service_centre',
      },
    ],
    officialApplicationUrl: 'https://pmsvanidhi.mohua.gov.in',
    officialSourceUrl: 'https://pmsvanidhi.mohua.gov.in',
    officialSourceTitle: 'PM SVANidhi Official Portal (MoHUA)',
    lastVerified: '2026-12-29',
    reviewDueDate: '2027-03-29',
    verificationStatus: 'verified',
    keywords: [
      'svanidhi', 'street vendor', 'vendor', 'stall', 'cart', 'snacks', 'food stall',
      'working capital', 'ulb', 'వీధి వ్యాపారి', 'స్వనిధి', 'स्ट्रीट वेंडर', 'स्वनिधि',
    ],
  },
  {
    id: 'ap-serp-livelihood',
    officialName: 'Andhra Pradesh SERP Rural Livelihood Programmes',
    department: 'Society for Elimination of Rural Poverty (SERP), Dept. of Rural Development, Govt. of Andhra Pradesh',
    geography: 'Rural Andhra Pradesh',
    targetBeneficiaries: 'Rural women and household micro-enterprises in Andhra Pradesh.',
    purpose:
      'Umbrella portal for Andhra Pradesh rural livelihood, women enterprise, and community-based organisation programmes.',
    benefits: [],
    eligibilityOverview:
      'Programme-specific eligibility criteria vary by current Andhra Pradesh government circulars and district rollout. Direct verification on the official SERP portal is required.',
    eligibilityCriteria: [],
    exclusions: [],
    requiredDocuments: [],
    applicationProcedure: [],
    officialApplicationUrl: 'https://cbo-serp.ap.gov.in/',
    officialSourceUrl: 'https://cbo-serp.ap.gov.in/',
    officialSourceTitle: 'SERP Andhra Pradesh Official Portal',
    lastVerified: '2026-12-29',
    reviewDueDate: '2027-01-31',
    verificationStatus: 'needs_review',
    keywords: [
      'serp', 'andhra', 'ap', 'lakhpati', 'rural livelihood', 'ఆంధ్ర', 'సెర్ప్', 'గ్రామీణ జీవనోపాధి',
    ],
  },
]);
