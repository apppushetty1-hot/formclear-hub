/* FormClear — structured portal knowledge base (data/portals.js)
   Powers the homepage search, category counts, region filters and quick chips.
   Every URL here is an official .gov.in / .nic.in portal. Nothing is collected. */
window.FORMCLEAR = {
  siteUrl: "https://formclear-hub.pages.dev",
  categories: [
    { id: "scholarships", name: "Scholarships", desc: "SSP, NSP, post-matric & renewal" },
    { id: "university", name: "University & Exams", desc: "UUCMS, exam fees, ABC, APAAR" },
    { id: "certificates", name: "Caste & Income Certificates", desc: "Nadakacheri, RD number, AJSK" },
    { id: "ids", name: "ID & Bank Seeding", desc: "APAAR, NPCI, DBT, IPPB" }
  ],
  guides: [
    {
      id: "uucms",
      title: "Karnataka UUCMS Portal Helper",
      short: "UUCMS",
      url: "guides/uucms.html",
      region: "karnataka",
      category: "university",
      portal: "uucms.karnataka.gov.in",
      portalUrl: "https://uucms.karnataka.gov.in/",
      summary: "Login, mobile \u201c3 dots\u201d menu fix, ABC/APAAR linking, exam fee receipts, ODP reset and CGPA conversion.",
      keywords: ["uucms", "unified university college management system", "karnataka uucms", "uucms login", "3 dots", "three dots", "3dots", "mobile menu", "desktop site", "abc", "abc id", "apaar", "apaar id", "digilocker", "name mismatch", "60%", "revalidation", "exam fee", "fee receipt", "receipt missing", "transaction history", "odp", "odp login", "password reset", "forgot password", "student id", "cgpa", "cgpa to percentage", "subject mapping", "index data", "results", "exam registration", "university", "college", "usn", "\u0cb5\u0cbf\u0cb6\u0ccd\u0cb5\u0cb5\u0cbf\u0ca6\u0ccd\u0caf\u0cbe\u0cb2\u0caf", "\u0cb2\u0cbe\u0c97\u0cbf\u0ca8\u0ccd", "\u0cae\u0cbe\u0cb0\u0ccd\u0c95\u0ccd\u0cb8\u0ccd"],
      errors: [
        { id: "error-3-dots", title: "Mobile browser \u201cThree Dots\u201d hidden menu fix", summary: "The UUCMS header menu disappears on phones \u2014 switch to Desktop site and tap the \u22ee icon.", keywords: ["3 dots", "three dots", "3dots", "menu hidden", "menu missing", "hamburger", "desktop site", "mobile menu not opening", "three dot menu", "\u0cae\u0cc2\u0cb0\u0cc1 \u0c9a\u0cc1\u0c95\u0ccd\u0c95\u0cc6"] },
        { id: "error-abc-apaar", title: "ABC / APAAR ID not linking \u2014 DigiLocker name match under 60%", summary: "How the name-similarity check works, how to correct the record and how to re-validate.", keywords: ["abc", "abc id", "apaar", "apaar id", "digilocker", "name mismatch", "60%", "revalidation", "validate abc", "abc not linked", "academic bank of credits"] },
        { id: "error-fee-receipt", title: "Exam fee receipt missing \u2014 recover from Student Fees Transaction History", summary: "Find the receipt or transaction reference when the payment succeeded but no receipt appears.", keywords: ["receipt missing", "fee receipt", "exam fee receipt", "transaction history", "student fees", "payment success no receipt", "utr", "double payment"] },
        { id: "error-odp-login", title: "ODP login and password reset", summary: "Reset the ODP password, unlock the account and recover a forgotten Student ID.", keywords: ["odp", "odp login", "odp password", "reset password", "forgot password", "account locked", "student id forgotten", "otp not received"] },
        { id: "error-cgpa", title: "CGPA to percentage conversion reference", summary: "Which formula to use, where it is printed, and how to show it on scholarship forms.", keywords: ["cgpa", "cgpa to percentage", "percentage conversion", "cgpa formula", "vtu cgpa", "marks card percentage"] },
        { id: "error-subject-mapping", title: "Subject mapping / wrong subject in exam registration", summary: "When the paper shown does not match your scheme \u2014 who fixes the mapping and how.", keywords: ["subject mapping", "wrong subject", "subject not mapped", "index data", "exam registration", "paper missing", "scheme"] }
      ]
    },
    {
      id: "ssp",
      title: "Karnataka SSP Post-Matric Scholarship Helper",
      short: "SSP Post-Matric",
      url: "guides/ssp-post-matric.html",
      region: "karnataka",
      category: "scholarships",
      portal: "ssp.postmatric.karnataka.gov.in",
      portalUrl: "https://ssp.postmatric.karnataka.gov.in/",
      summary: "RD number entry, Kutumba fetch errors, e-Attestation index mismatch, single-PDF uploads, post-submit lock and DBT pending.",
      keywords: ["ssp", "ssp post matric", "post matric scholarship", "postmatric", "scholarship", "karnataka scholarship", "rd number", "15 digit", "kutumba", "kutumba id", "e-attestation", "e attestation", "attestation", "index data", "index mismatch", "merge pdf", "single pdf", "200kb pdf", "post submit lock", "correction", "amount pending", "dbt", "payment pending", "npci", "seeding", "renewal", "vidyarthi vetana", "\u0cb5\u0cbf\u0ca6\u0ccd\u0caf\u0cbe\u0cb0\u0ccd\u0ca5\u0cbf\u0cb5\u0cc6\u0ca4\u0ca8", "\u0c86\u0ca6\u0cbe\u0caf \u0caa\u0ccd\u0cb0\u0cae\u0cbe\u0ca3\u0caa\u0ca4\u0ccd\u0cb0", "\u0c9c\u0cbe\u0ca4\u0cbf \u0caa\u0ccd\u0cb0\u0cae\u0cbe\u0ca3\u0caa\u0ca4\u0ccd\u0cb0"],
      errors: [
        { id: "error-rd-number", title: "Exact 15-digit RD number entry & caste/income mismatch", summary: "Where each digit comes from, why \u201cinvalid RD number\u201d appears and what to do when certificate values differ.", keywords: ["rd number", "15 digit rd", "rd number invalid", "caste mismatch", "income mismatch", "rd number entry", "rd no"] },
        { id: "error-kutumba", title: "Kutumba ID family fetch error", summary: "\u201cUnable to fetch family details\u201d \u2014 fix the family record, head-of-family link and member list.", keywords: ["kutumba", "kutumba id", "family fetch", "family details not fetched", "kutumba error", "ration card", "family id"] },
        { id: "error-e-attestation", title: "e-Attestation Index Data word-for-word mismatch", summary: "Prevent the college verification rejection caused by spelling, DOB or parent-name differences.", keywords: ["e-attestation", "e attestation", "attestation pending", "index data", "index data mismatch", "word for word", "college verification", "attestation rejected"] },
        { id: "error-merge-pdf", title: "Merging multi-page certificates into a single PDF", summary: "Combine front and back pages into one PDF under 200 KB without any upload.", keywords: ["merge pdf", "single pdf", "combine images", "multi page pdf", "pdf under 200kb", "scan merge", "certificate pdf"] },
        { id: "error-post-submit", title: "Post-submit lock and correction recovery", summary: "What is locked after submission, who can send it back, and how to correct without a duplicate application.", keywords: ["post submit lock", "locked", "correction", "edit application", "cannot edit", "send back", "duplicate application"] },
        { id: "error-dbt-pending", title: "DBT \u201cAmount Pending\u201d and NPCI bank verification", summary: "Why a sanctioned scholarship still shows pending and how to confirm Aadhaar-bank seeding.", keywords: ["amount pending", "dbt", "payment pending", "scholarship not received", "npci", "seeding", "payment returned", "utr", "bank verification"] }
      ]
    },
    {
      id: "nadakacheri",
      title: "Nadakacheri Caste & Income Certificate Helper",
      short: "Nadakacheri",
      url: "guides/nadakacheri.html",
      region: "karnataka",
      category: "certificates",
      portal: "nadakacheri.karnataka.gov.in",
      portalUrl: "https://nadakacheri.karnataka.gov.in/",
      summary: "15-digit RD number lookup, status without login, digitally signed certificate download, validity rules and Grama One corrections.",
      keywords: ["nadakacheri", "nadakacheri status", "ajsk", "atalji janasnehi", "atalji janasnehi kendra", "caste certificate", "income certificate", "jaathi", "jati", "jathi pramanapatra", "aadaya", "aadaya pramanapatra", "rd number", "15 digit", "certificate download", "certificate reprint", "validity", "renewal", "grama one", "bapuji seva kendra", "tahsildar", "taluk", "\u0ca8\u0cbe\u0ca1\u0c95\u0c9a\u0cc7\u0cb0\u0cbf", "\u0c9c\u0cbe\u0ca4\u0cbf \u0caa\u0ccd\u0cb0\u0cae\u0cbe\u0ca3\u0caa\u0ca4\u0ccd\u0cb0", "\u0c86\u0ca6\u0cbe\u0caf \u0caa\u0ccd\u0cb0\u0cae\u0cbe\u0ca3\u0caa\u0ca4\u0ccd\u0cb0"],
      errors: [
        { id: "error-rd-lookup", title: "Find the 15-digit RD number on an existing certificate", summary: "Where it is printed, how to recover it if the certificate or acknowledgement slip is lost.", keywords: ["rd number", "find rd number", "rd number lost", "15 digit", "rd no", "acknowledgement", "reprint"] },
        { id: "error-status-login-free", title: "Check live application status without login", summary: "Use the Nadakacheri status page with just the RD number and the captcha.", keywords: ["status check", "track application", "status without login", "application status", "rd status", "check status"] },
        { id: "error-download-signed", title: "Download the digitally signed certificate (PDF with QR)", summary: "Get the QR-verified PDF that universities and scholarship portals accept.", keywords: ["download certificate", "digitally signed", "qr code certificate", "pdf download", "e-sign certificate", "signed certificate"] },
        { id: "error-validity", title: "Validity and renewal rules (caste vs income)", summary: "Which certificate expires, which does not, and when to apply for a fresh income certificate.", keywords: ["validity", "expiry", "renewal", "income certificate expiry", "caste certificate valid", "certificate valid period"] },
        { id: "error-grama-one-correction", title: "Grama One / AJSK correction steps for wrong details", summary: "Fix a spelling, DOB or address mistake in an issued certificate without editing the PDF.", keywords: ["name correction", "dob correction", "grama one", "ajsk", "bapuji seva kendra", "correction", "wrong name", "wrong dob"] }
      ]
    },
    {
      id: "seva-sindhu",
      title: "Seva Sindhu / Seva One (Seva Sindhu GSC) Helper",
      short: "Seva Sindhu / Seva One",
      url: "guides/seva-sindhu.html",
      region: "karnataka",
      category: "certificates",
      portal: "sevaone.karnataka.gov.in",
      portalUrl: "https://sevaone.karnataka.gov.in/",
      summary: "Seva One login migration, the wrong status-tracking-box trap, Aadhaar e-Sign pop-up failures and DigiLocker certificate fetch.",
      keywords: ["seva sindhu", "sevasindhu", "seva one", "sevaone", "seva sindhu gsc", "gsc", "sakala", "status tracking", "status box", "e-sign", "e-sign error", "esign", "aadhaar otp", "otp failed", "popup blocked", "digilocker", "certificate fetch", "bus pass", "student bus pass", "revenue department", "acknowledgement", "\u0cb8\u0cc7\u0cb5\u0cbe \u0cb8\u0cbf\u0c82\u0ca7\u0cc1", "\u0cb8\u0cc7\u0cb5\u0cbe \u0c92\u0ca8\u0ccd"],
      errors: [
        { id: "error-sevaone-login", title: "Citizen login migration to Seva One", summary: "Use the old Seva Sindhu credentials on Seva One, verify OTP and keep one profile.", keywords: ["seva one login", "seva sindhu login", "login migration", "old login not working", "new login", "user not found", "citizen login"] },
        { id: "error-status-box", title: "Avoid the \u201cWrong Status Tracking Box\u201d trap", summary: "Revenue Department vs Other Departments vs Student Bus Pass \u2014 which box takes which number.", keywords: ["status box", "wrong status", "track application", "revenue vs other department", "student bus pass status", "record not found", "status tracking"] },
        { id: "error-esign", title: "Fix Aadhaar e-Sign / OTP browser pop-up failures", summary: "Why the e-Sign window closes on mobile and the exact browser settings that fix it.", keywords: ["e-sign error", "e-sign failed", "esign", "aadhaar otp not received", "popup blocked", "esing popup", "otp failed", "browser"] },
        { id: "error-digilocker-fetch", title: "Fetch approved certificates via DigiLocker", summary: "Pull the issued caste, income or domicile certificate into DigiLocker after approval.", keywords: ["digilocker", "fetch certificate", "issued documents", "download certificate digilocker", "digilocker fetch"] },
        { id: "error-sakala-gsc", title: "Sakala / GSC acknowledgement not found", summary: "Which number to use, where the GSC number is printed and what to do when it shows no record.", keywords: ["sakala", "gsc", "acknowledgement", "acknowledgment number", "sakala id", "token", "application number", "not found"] }
      ]
    },
    {
      id: "nsp-otr",
      title: "All-India NSP (National Scholarship Portal) & OTR Helper",
      short: "NSP & OTR",
      url: "guides/nsp-otr.html",
      region: "all-india",
      category: "scholarships",
      portal: "scholarships.gov.in",
      portalUrl: "https://scholarships.gov.in/",
      summary: "OTR generation, Aadhaar FaceRD app errors, institute and district nodal verification, defect resubmission and PFMS tracking.",
      keywords: ["nsp", "national scholarship portal", "scholarships.gov.in", "otr", "otr number", "one time registration", "face auth", "face authentication", "facerd", "aadhaar face app", "biometric", "institute verification", "nodal officer", "dno", "ino", "defect", "resubmission", "pfms", "payment status", "dbt", "central scholarship", "\u0cb0\u0cbe\u0cb7\u0ccd\u0c9f\u0ccd\u0cb0\u0cc0\u0caf \u0cb5\u0cbf\u0ca6\u0ccd\u0caf\u0cbe\u0cb0\u0ccd\u0ca5\u0cbf\u0cb5\u0cc6\u0ca4\u0ca8"],
      errors: [
        { id: "error-otr", title: "One-Time Registration (OTR) number generation", summary: "Generate the OTR with Aadhaar OTP and face authentication, or recover an OTR you already have.", keywords: ["otr", "otr number", "one time registration", "otr not generated", "otr forgot", "otr already exists"] },
        { id: "error-face-auth", title: "Aadhaar FaceRD / face-authentication app errors", summary: "Install, permit and retry the Aadhaar FaceRD app so the face match goes through.", keywords: ["face auth", "facerd", "face authentication failed", "aadhaar face app", "face auth not working", "face match failed"] },
        { id: "error-verification-track", title: "Institute & District Nodal Officer verification tracking", summary: "Read the status stages and know exactly whom to contact when it sits at the institute.", keywords: ["institute verification", "nodal officer", "dno", "ino", "application pending at institute", "verification pending", "biometric verification"] },
        { id: "error-defect", title: "Defect application resubmission", summary: "Open the defect list, fix only the flagged fields and resubmit before the defect deadline.", keywords: ["defect", "application defect", "resubmit", "defect raised", "application returned", "defect deadline"] },
        { id: "error-pfms", title: "PFMS payment status tracking", summary: "Track the sanctioned amount after institute verification and read PFMS failure codes.", keywords: ["pfms", "payment status", "payment not received", "scholarship payment", "track payment", "pfms status"] }
      ]
    },
    {
      id: "abc-apaar-npci",
      title: "All-India ABC / APAAR ID & NPCI Bank Seeding Helper",
      short: "ABC / APAAR & NPCI",
      url: "guides/abc-apaar-npci.html",
      region: "all-india",
      category: "ids",
      portal: "abc.gov.in",
      portalUrl: "https://www.abc.gov.in/",
      summary: "Create APAAR via DigiLocker, fix name mismatches with the 10th marks card, check NPCI seeding and use the IPPB fast-seeding route.",
      keywords: ["abc", "abc id", "apaar", "apaar id", "digilocker", "apaar digilocker", "name mismatch", "father name mismatch", "mother name mismatch", "10th marks card", "npci", "bank seeding", "seeding status", "dbt", "dbt rejected", "myaadhaar", "ippb", "india post payments bank", "post office", "bank account", "aadhaar bank link", "\u0caa\u0cbf\u0ca1\u0cb0\u0ccd", "\u0c9c\u0cbe\u0ca4\u0cbf"],
      errors: [
        { id: "error-apaar-digilocker", title: "Create APAAR ID via DigiLocker", summary: "The consent flow, the 12-digit APAAR ID and what to do when consent already exists.", keywords: ["apaar", "apaar id", "create apaar", "digilocker apaar", "12 digit apaar", "apaar consent"] },
        { id: "error-name-mismatch", title: "Fix student / parent name mismatch against 10th marks card", summary: "Which record is the reference, who can change it and how to re-run the check.", keywords: ["name mismatch", "father name mismatch", "mother name mismatch", "10th marks card", "apaar name", "sslc name", "name correction"] },
        { id: "error-npci-check", title: "Check Aadhaar-NPCI DBT bank seeding status on myAadhaar", summary: "Read the seeding result on myAadhaar and understand what \u201cseeded\u201d actually means.", keywords: ["npci", "bank seeding", "seeding status", "dbt mapping", "myaadhaar bank seeding", "aadhaar bank link", "check seeding"] },
        { id: "error-dbt-rejected", title: "Resolve inactive / rejected DBT mapping", summary: "Why the mapper rejects an account and the branch visit that fixes it in 7\u201315 days.", keywords: ["dbt rejected", "inactive mapping", "seeding rejected", "bank rejected", "dbt failure", "account not seeded"] },
        { id: "error-ippb", title: "India Post Payments Bank (IPPB) fast-seeding workaround", summary: "Open an IPPB account at the post office and get Aadhaar seeding done in days.", keywords: ["ippb", "india post", "post office bank", "fast seeding", "india post payments bank", "gds"] },
        { id: "error-bank-change", title: "Change bank account after the scholarship is sanctioned", summary: "What to update first \u2014 NPCI seeding, then the portal \u2014 to avoid a returned payment.", keywords: ["change bank account", "bank change", "update bank details", "account closed", "new bank account"] }
      ]
    }
  ]
};
