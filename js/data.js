
/* ==================================================
   MN DVS - High-Fidelity Prototype
   ICS 377 - Interaction Design with User Experience

   Centralized Service and Office Information

   Sources:
   Minnesota DPS, Hennepin County, Anoka County,
   and the City of Richfield.

   Wait times and appointment slots are simulated.
================================================== */

"use strict";

/* ---------- 1. Official Sources ---------- */

const DVS_SOURCES = {

    state:
        "https://dps.mn.gov/divisions/dvs",

    online:
        "https://drive.mn.gov",

    realId:
        "https://assets.dps.mn.gov/files/dvs/dvs-real-id-document-requirements.pdf?v=1786133866",

    driverManual:
    "https://assets.dps.mn.gov/files/dvs/dvs-class-d-drivers-manual-english.pdf",

    roadTestGuide:
    "https://assets.dps.mn.gov/files/dvs/Driver-27s-License-Study-Guide.pdf",
   
    hennepin:
        "https://www.hennepincounty.gov/service-centers",

    hennepinLicense:
        "https://www.hennepincounty.gov/services/licenses-certificates/identification/drivers-license",

    hennepinTabs:
        "https://www.hennepincounty.gov/services/licenses-certificates/vehicle/license-tabs",

    hennepinTitles:
        "https://preview.hennepincounty.gov/services/licenses-certificates/vehicle/vehicle-titles-and-registration",

    hennepinPlates:
        "https://www.hennepincounty.gov/services/licenses-certificates/vehicle/license-plates",

    anoka:
        "https://anokacountymn.gov/1220/Locations",

    anokaAppointments:
        "https://anokacountymn.gov/3900/Schedule-Appointment",

    anokaLicense:
        "https://www.anokacountymn.gov/1386/Drivers-License",

    anokaRenewal:
        "https://www.anokacountymn.gov/1869/Drivers-License-Renewal",

    anokaDirectory:
        "https://mn-anokacounty2.civicplus.com/DocumentCenter/View/42870/POG-11-1-2026?bidId=",

    richfield:
        "https://www.richfieldmn.gov/departments/motor_vehicle___passports/index.php",

    disability:
        "https://dps.mn.gov/divisions/dvs/vehicle/disability-parking-certificates",

    examStations:
        "https://assets.dps.mn.gov/files/dvs/dvs-dr-dla-training-handouts-2026-4.pdf",

    roadTestReference:
        "https://www.co.sherburne.mn.us/DocumentCenter/View/177/Exam-Station-Locations-PDF"

};

/* ---------- 2. Website Configuration ---------- */

const DVS_CONFIG = {

    name: "Minnesota Driver and Vehicle Services",

    shortName: "MN DVS",

    prototype: true,

    researchDate: "2026-11-29",

    officialWebsite: DVS_SOURCES.state,

    onlineServices: DVS_SOURCES.online,

    coverage:
        "Selected Twin Cities metropolitan area offices",

    disclaimer:
        "Unofficial academic prototype. Office information is based on published government sources. Wait times, appointment availability and online transactions are simulated.",

    storageKeys: {

        appointments: "dvs_appointments",

        selection: "dvs_selection",

        checklists: "dvs_checklists",

        confirmation: "dvs_confirmation"

    }

};

/* ---------- 3. Service Availability Types ---------- */

const SERVICE_TYPES = {

    online: {

        label: "Online available",

        className: "status-online",

        description:
            "An online service option is available. Eligibility and processing requirements may vary."

    },

    inPerson: {

        label: "In-person visit required",

        className: "status-in-person",

        description:
            "An office visit is required for this transaction."

    },

    hybrid: {

        label: "Online & in-person",

        className: "status-hybrid",

        description:
            "Start or prepare your application online before completing the required steps."

    },

    multiple: {

        label: "Multiple options (check requirements)",

        className: "status-online",

        description:
            "Online, mail or in-person options may be available depending on the transaction."

    }

};

/* ---------- 4. License and ID Services ---------- */

const DVS_SERVICES = [

    {
        id: "license-renewal",

        category: "licenses",

        title: "Driver's License Renewal",

        shortTitle: "Renew Driver's License",

        icon: "bi-person-vcard",

        type: "hybrid",

        popular: true,

        appointment: true,

        description:
            "Renew an existing Minnesota driver's license. Most applicants complete their renewal at a driver's license office.",

        keywords: [
            "license",
            "driver",
            "renew",
            "renewal",
            "expired",
            "class d"
        ],

        fee:
            "Depends on license class and transaction. Review current official fees.",

        steps: [
            "Prepare the renewal application online or complete it at a licensing office.",
            "Bring your current Minnesota driver's license.",
            "Complete the required vision screening.",
            "Have your photograph taken and pay the applicable fee."
        ],

        documents: [
            "Current Minnesota driver's license",
            "Additional identification if required",
            "Legal name change documents if applicable",
            "Payment for the renewal"
        ],

        notes: [
            "Most regular licenses renew every four years.",
            "A license expired for more than one year may require a knowledge test.",
            "Upgrading to REAL ID requires additional documentation."
        ],

        source: DVS_SOURCES.driverManual,

        officialUrl: DVS_SOURCES.roadTestGuide,

        onlineUrl: DVS_SOURCES.online
    },

    {
        id: "real-id",

        category: "licenses",

        title: "REAL ID Application",

        shortTitle: "Apply for REAL ID",

        icon: "bi-person-badge",

        type: "hybrid",

        popular: true,

        appointment: true,

        description:
            "Apply for a REAL ID-compliant Minnesota driver's license or identification card for federal identification purposes.",

        keywords: [
            "real id",
            "realid",
            "travel",
            "airport",
            "federal",
            "identification"
        ],

        fee:
            "Depends on the license or ID transaction. Consult the current official fee schedule.",

        steps: [
            "Review the official REAL ID document guide.",
            "Gather the required identity and residency documents.",
            "Use online preparation or document pre-verification if available.",
            "Visit a participating licensing office to complete your application."
        ],

        documents: [
            "One qualifying document establishing identity, birth date and lawful U.S. presence",
            "First qualifying Minnesota residency document",
            "Second qualifying Minnesota residency document",
            "Know your Social Security number, subject to applicable exceptions",
            "Certified proof of each legal name change if applicable",
            "Payment for the applicable transaction"
        ],

        notes: [
            "Examples of identity documents include an eligible passport or birth certificate.",
            "Residency evidence may include eligible utility bills or financial statements.",
            "Bring acceptable original or certified documents.",
            "Photocopies and digital images are not accepted under the published document guidance.",
            "A REAL ID is not the only acceptable identification for domestic air travel."
        ],

        source: DVS_SOURCES.realId,

        officialUrl: DVS_SOURCES.realId,

        onlineUrl: DVS_SOURCES.online

    },

    {
        id: "replace-license",

        category: "licenses",

        title: "Replace Lost or Damaged License",

        shortTitle: "Replace License",

        icon: "bi-credit-card-2-front",

        type: "hybrid",

        popular: false,

        appointment: true,

        description:
            "Request a duplicate Minnesota driver's license or identification card when the original is lost, stolen or damaged.",

        keywords: [
            "replace",
            "lost",
            "stolen",
            "damaged",
            "duplicate",
            "replacement"
        ],

        fee:
            "Hennepin County lists $26 for a standard or REAL ID duplicate and $41 for an enhanced license duplicate. Confirm current fees before applying.",

        steps: [
            "Review the official duplicate license requirements.",
            "Start your application through the official service portal.",
            "Prepare the required identification information.",
            "Complete your transaction through the applicable licensing office."
        ],

        documents: [
            "Identification information required for your application",
            "Social Security number if applicable",
            "Existing damaged license if available",
            "Parent or guardian documentation if required",
            "Payment for the duplicate license"
        ],

        notes: [
            "Requirements depend on the type of license.",
            "Richfield provides only limited lost or stolen license replacement services.",
            "Richfield does not process enhanced driver's licenses."
        ],

        source: DVS_SOURCES.hennepinLicense,

        officialUrl: DVS_SOURCES.hennepinLicense,

        onlineUrl: DVS_SOURCES.online

    },

    {
        id: "address-change",

        category: "licenses",

        title: "Change Your Address",

        shortTitle: "Change Address",

        icon: "bi-house-door",

        type: "hybrid",

        popular: false,

        appointment: true,

        description:
            "Update the residential address associated with your Minnesota driver's license or identification card.",

        keywords: [
            "address",
            "move",
            "moving",
            "residence",
            "update"
        ],

        fee:
            "Applicable duplicate or replacement fees may apply.",

        steps: [
            "Review the address change instructions.",
            "Prepare your updated Minnesota residential address.",
            "Begin the appropriate application.",
            "Complete the required replacement or address update process."
        ],

        documents: [
            "Current driver's license or identification card",
            "Updated residential address",
            "Supporting residency documents when required",
            "Payment for applicable fees"
        ],

        notes: [
            "Requirements may differ for standard, REAL ID and enhanced cards.",
            "Richfield limits address changes to qualifying replacement transactions."
        ],

        source: DVS_SOURCES.anokaLicense,

        officialUrl: DVS_SOURCES.hennepinLicense,

        onlineUrl: DVS_SOURCES.online

    },

    /* ---------- 5. Vehicle Services ---------- */

    {
        id: "registration-renewal",

        category: "vehicles",

        title: "Vehicle Registration Renewal",

        shortTitle: "Renew Vehicle Tabs",

        icon: "bi-car-front",

        type: "online",

        popular: true,

        appointment: true,

        description:
            "Renew your Minnesota vehicle registration online or through an available local processing option.",

        keywords: [
            "vehicle",
            "registration",
            "tabs",
            "renew",
            "renewal",
            "car",
            "sticker"
        ],

        fee:
            "Use the applicable amount shown on your registration renewal notice.",

        steps: [
            "Locate your vehicle registration renewal notice.",
            "Gather your current insurance information.",
            "Choose online, mail, drop-off or in-person renewal where available.",
            "Submit the renewal and applicable payment through an official service."
        ],

        documents: [
            "Vehicle registration renewal notice",
            "Current vehicle insurance information",
            "Vehicle identification information if requested",
            "Payment for registration renewal"
        ],

        notes: [
            "Insurance information is required for renewal.",
            "Hennepin County provides online, mail, drop-off and in-person options."
        ],

        source: DVS_SOURCES.hennepinTabs,

        officialUrl: DVS_SOURCES.hennepinTabs,

        onlineUrl: DVS_SOURCES.online

    },

    {
        id: "title-transfer",

        category: "vehicles",

        title: "Vehicle Title Transfer",

        shortTitle: "Transfer Vehicle Title",

        icon: "bi-file-earmark-text",

        type: "multiple",

        popular: false,

        appointment: true,

        description:
            "Transfer vehicle ownership after buying, selling or otherwise acquiring a vehicle.",

        keywords: [
            "title",
            "transfer",
            "ownership",
            "buy",
            "sell",
            "purchase"
        ],

        fee:
            "Varies according to the transaction, vehicle, applicable taxes and title fees.",

        steps: [
            "Review the ownership transfer requirements.",
            "Ensure the title and seller information are completed correctly.",
            "Gather vehicle, insurance and supporting information.",
            "Use an available title application process or visit a motor vehicle office."
        ],

        documents: [
            "Properly completed vehicle title",
            "Vehicle and insurance information",
            "Buyer and seller information as required",
            "Odometer disclosure where applicable",
            "Lien release if applicable",
            "Identification for an in-person application",
            "Payment for taxes and applicable fees"
        ],

        notes: [
            "Hennepin County offers online title applications as well as in-person processing.",
            "Additional requirements may apply to out-of-state vehicles or vehicles with liens."
        ],

        source: DVS_SOURCES.hennepinTitles,

        officialUrl: DVS_SOURCES.hennepinTitles

    },

    {
        id: "disability-permit",

        category: "vehicles",

        title: "Disability Parking Certificate",

        shortTitle: "Disability Parking Permit",

        icon: "bi-universal-access",

        type: "multiple",

        popular: false,

        appointment: false,

        description:
            "Apply for an eligible disability parking certificate using the official Minnesota DVS application.",

        keywords: [
            "disability",
            "parking",
            "permit",
            "certificate",
            "accessible"
        ],

        fee:
            "Depends on the certificate type and application circumstances.",

        steps: [
            "Download the official disability parking certificate application.",
            "Complete the applicant section.",
            "Obtain the required health professional certification.",
            "Submit the completed application to an authorized motor vehicle office or by mail."
        ],

        documents: [
            "Completed official application",
            "Required health professional certification",
            "Applicable supporting information",
            "Payment if required"
        ],

        notes: [
            "Certificate eligibility is determined under Minnesota law.",
            "Certificate duration depends on the certified disability.",
            "Do not upload medical information to this prototype."
        ],

        source: DVS_SOURCES.disability,

        officialUrl: DVS_SOURCES.disability

    },

    {
        id: "license-plates",

        category: "vehicles",

        title: "License Plate Services",

        shortTitle: "License Plates",

        icon: "bi-card-text",

        type: "multiple",

        popular: false,

        appointment: true,

        description:
            "Find information about replacement, personalized and specialized Minnesota vehicle license plates.",

        keywords: [
            "plate",
            "plates",
            "specialty",
            "personalized",
            "replacement"
        ],

        fee:
            "Varies by plate type and transaction.",

        steps: [
            "Identify the plate type or replacement service you need.",
            "Review the application and eligibility requirements.",
            "Prepare your vehicle registration information.",
            "Submit the application using an available official service option."
        ],

        documents: [
            "Vehicle registration information",
            "Required application for the selected plate type",
            "Eligibility documentation for specialized plates if required",
            "Payment for applicable fees"
        ],

        notes: [
            "Standard replacement plates may be available online.",
            "Specialized plates may have additional qualifications."
        ],

        source: DVS_SOURCES.hennepinPlates,

        officialUrl: DVS_SOURCES.hennepinPlates

    },

    {
        id: "vehicle-registration",

        category: "vehicles",

        title: "Register a Vehicle",

        shortTitle: "Register a Vehicle",

        icon: "bi-truck-front",

        type: "multiple",

        popular: false,

        appointment: true,

        description:
            "Register a newly acquired vehicle or a vehicle being registered in Minnesota for the first time.",

        keywords: [
            "register",
            "new vehicle",
            "new resident",
            "out of state"
        ],

        fee:
            "Depends on the vehicle, registration taxes and applicable fees.",

        steps: [
            "Review Minnesota title and registration requirements.",
            "Gather the vehicle ownership documents.",
            "Prepare current insurance information.",
            "Complete the appropriate registration and title application."
        ],

        documents: [
            "Vehicle title or existing registration card as applicable",
            "Vehicle identification information",
            "Insurance information",
            "Identification for an in-person transaction",
            "Required application documents",
            "Payment for taxes and registration fees"
        ],

        notes: [
            "Requirements depend on the vehicle and ownership circumstances.",
            "Additional documentation may be necessary for vehicles from another state."
        ],

        source: DVS_SOURCES.hennepinTitles,

        officialUrl: DVS_SOURCES.hennepinTitles

    },

    /* ---------- 6. Road Test Services ---------- */

    {
        id: "road-test",

        category: "licenses",

        title: "Road Test Scheduling",

        shortTitle: "Schedule a Road Test",

        icon: "bi-signpost-split",

        type: "hybrid",

        popular: true,

        appointment: true,

        description:
            "Prepare for a Minnesota Class D driving skills test at an authorized DVS exam station.",

        keywords: [
            "road test",
            "driving test",
            "exam",
            "permit",
            "skills test"
        ],

        fee:
            "Consult the official DVS testing fee schedule. Retest or missed appointment fees may apply.",

        steps: [
            "Confirm that you meet the road test eligibility requirements.",
            "Complete the online pre-application.",
            "Schedule your test through the official DVS appointment system.",
            "Prepare your instruction permit, vehicle and required accompanying driver."
        ],

        documents: [
            "Valid instruction permit",
            "Proof of vehicle insurance",
            "Vehicle with current registration",
            "Licensed accompanying driver",
            "Vehicle in safe operating condition",
            "Additional driver education documentation if required"
        ],

        notes: [
            "Road tests are conducted at authorized exam stations.",
            "Ordinary county license centers do not conduct road tests.",
            "Additional requirements apply to younger applicants.",
            "Consult the Minnesota Driver's Manual for the full road test checklist."
        ],

        source: DVS_SOURCES.driverManual,

        officialUrl: DVS_SOURCES.driverManual,

        onlineUrl: DVS_SOURCES.online

    }

];

/* ---------- 7. Office Service Groups ---------- */

/*
   Service groups are based on published county
   service descriptions.

   Individual transactions may have restrictions.
   Confirm requirements before visiting.
*/

const HENNEPIN_SERVICES = [

    "license-renewal",
    "real-id",
    "replace-license",
    "address-change",
    "registration-renewal",
    "title-transfer",
    "disability-permit",
    "license-plates",
    "vehicle-registration"

];

const ANOKA_SERVICES = [

    "license-renewal",
    "real-id",
    "replace-license",
    "address-change",
    "registration-renewal",
    "title-transfer",
    "license-plates",
    "vehicle-registration"

];

const RICHFIELD_SERVICES = [

    "replace-license",
    "address-change",
    "registration-renewal",
    "title-transfer",
    "disability-permit",
    "license-plates"

];

/* ---------- 8. Create Office Records ---------- */

function createOffice(record) {

    return {

        distance: null,

        accessibility: null,

        waitTimeSimulated: true,

        availabilitySimulated: true,

        sourceChecked: "2026-11-29",

        ...record

    };

}

function createHennepinOffice(record) {

    return createOffice({

        county: "Hennepin",

        officeType: "County Service Center",

        hours: "Monday-Friday, 8:00 AM-4:00 PM",

        phone: "612-348-8240",

        email: "servicecenterinfo@hennepin.us",

        services: [...HENNEPIN_SERVICES],

        source: DVS_SOURCES.hennepin,

        appointmentUrl: DVS_SOURCES.hennepin,

        liveWaitUrl: DVS_SOURCES.hennepin,

        notes:
            "Appointments and walk-in services are available. Confirm transaction-specific requirements and current office notices before visiting.",

        ...record

    });

}

function createAnokaOffice(record) {

    return createOffice({

        county: "Anoka",

        officeType: "County License Center",

        hours:
            "Mon, Wed-Fri: 8:30 AM-4:30 PM; Tue: 10:00 AM-6:00 PM",

        phone: "763-324-2100",

        email: "uc-licensebureau-2100@co.anoka.mn.us",

        services: [...ANOKA_SERVICES],

        source: DVS_SOURCES.anoka,

        appointmentUrl: DVS_SOURCES.anokaAppointments,

        notes:
            "Provides licensing and motor vehicle transactions. Does not conduct knowledge or road tests.",

        ...record

    });

}

/* ---------- 9. Real Office Locations ---------- */

/*
   Office information is based on published
   government information.

   Wait times and appointment availability are
   demonstration values.

   The shared simulation in main.js manages
   changing office wait times.

   No fictional travel distances are displayed.
*/

const DVS_OFFICES = [

    createHennepinOffice({

        id: "edina",

        name: "Southdale Service Center",

        city: "Edina",

        zip: "55435",

        address:
            "1225 Southdale Center, Edina, MN 55435",

        waitTime: 8,

        availability: "Available"

    }),

    createHennepinOffice({

        id: "brookdale",

        name: "Brookdale Service Center",

        city: "Brooklyn Center",

        zip: "55430",

        address:
            "6125 Shingle Creek Parkway, Suite 100, Brooklyn Center, MN 55430",

        waitTime: 25,

        availability: "Limited"

    }),

    createHennepinOffice({

        id: "government-center",

        name: "Government Center Service Center",

        city: "Minneapolis",

        zip: "55487",

        address:
            "300 South 6th Street, Suite A-025, Minneapolis, MN 55487",

        waitTime: 30,

        availability: "Limited"

    }),

    createHennepinOffice({

        id: "midtown",

        name: "Midtown Exchange Service Center",

        city: "Minneapolis",

        zip: "55407",

        address:
            "2929 Chicago Avenue South, Lower Level, Minneapolis, MN 55407",

        waitTime: 18,

        availability: "Available"

    }),

    createHennepinOffice({

        id: "north-minneapolis",

        name: "North Minneapolis Service Center",

        city: "Minneapolis",

        zip: "55411",

        address:
            "1001 Plymouth Avenue North, Minneapolis, MN 55411",

        waitTime: 12,

        availability: "Available"

    }),

    createHennepinOffice({

        id: "ridgedale",

        name: "Ridgedale Service Center",

        city: "Minnetonka",

        zip: "55305",

        address:
            "12601 Ridgedale Drive, Minnetonka, MN 55305",

        waitTime: 22,

        availability: "Available"

    }),

    createHennepinOffice({

        id: "maple-grove",

        name: "Maple Grove Service Center",

        city: "Maple Grove",

        zip: "55369",

        address:
            "9325 Upland Lane North, Suite 101, Maple Grove, MN 55369",

        waitTime: 15,

        availability: "Available"

    }),

    createOffice({

        id: "richfield",

        name: "Richfield DMV",

        city: "Richfield",

        zip: "55423",

        county: "Hennepin",

        officeType: "Municipal Motor Vehicle Office",

        address:
            "6700 Portland Avenue, Richfield, MN 55423",

        hours: "Monday-Friday, 8:00 AM-4:00 PM",

        phone: "612-861-9730",

        waitTime: 35,

        availability: "Limited",

        services: [...RICHFIELD_SERVICES],

        source: DVS_SOURCES.richfield,

        appointmentUrl: DVS_SOURCES.richfield,

        notes:
            "Limited license replacement and address change services. No license renewals, new REAL ID applications, enhanced license transactions or driving tests. The city recommends arriving by 2:30 PM."

    }),

    createAnokaOffice({

        id: "blaine",

        name: "Blaine License Center",

        city: "Blaine",

        zip: "55449",

        address:
            "10995 Club West Parkway NE, Blaine, MN 55449",

        waitTime: 20,

        availability: "Available"

    }),

    createAnokaOffice({

        id: "coon-rapids",

        name: "Coon Rapids License Center",

        city: "Coon Rapids",

        zip: "55433",

        address:
            "455 99th Avenue NW, Suite 100, Coon Rapids, MN 55433",

        waitTime: 12,

        availability: "Available"

    }),

    createAnokaOffice({

        id: "columbia-heights",

        name: "Columbia Heights License Center",

        city: "Columbia Heights",

        zip: "55421",

        address:
            "3982 Central Avenue NE, Columbia Heights, MN 55421",

        waitTime: 28,

        availability: "Limited"

    }),

    createAnokaOffice({

        id: "ham-lake",

        name: "Ham Lake License Center",

        city: "Ham Lake",

        zip: "55304",

        address:
            "17565 Central Avenue NE, Suite 330, Ham Lake, MN 55304",

        waitTime: 10,

        availability: "Available"

    }),

    createAnokaOffice({

        id: "ramsey",

        name: "Ramsey License Center",

        city: "Ramsey",

        zip: "55303",

        address:
            "7550 Sunwood Drive NW, Suite A, Ramsey, MN 55303",

        waitTime: 14,

        availability: "Available"

    }),

    createOffice({

        id: "anoka-exam",

        name: "Anoka Exam Station",

        city: "Anoka",

        zip: "55303",

        county: "Anoka",

        officeType: "State DVS Exam Station",

        address:
            "2830 Cutters Grove Avenue, Suite 108, Anoka, MN 55303",

        hours: "Monday-Friday, 8:00 AM-4:15 PM",

        phone: "651-201-7900",

        waitTime: 20,

        availability: "Available",

        services: ["road-test"],

        source: DVS_SOURCES.examStations,

        serviceSource: DVS_SOURCES.roadTestReference,

        appointmentUrl: DVS_SOURCES.online,

        notes:
            "Exam station. Verify current driving test offerings and appointment requirements through the official DVS portal."

    })

];

/* ---------- 10. Simulated Appointment Slots ---------- */

const DVS_TIME_SLOTS = [

    "8:30 AM",
    "9:00 AM",
    "9:30 AM",
    "10:00 AM",
    "10:30 AM",
    "11:00 AM",
    "11:30 AM",
    "1:00 PM",
    "1:30 PM",
    "2:00 PM",
    "2:30 PM",
    "3:00 PM",
    "3:30 PM"

];

const DVS_SIMULATION = {

    enabled: true,

    waitTimeLabel: "Simulated estimated wait",

    availabilityLabel: "Demo appointment availability",

    appointmentNotice:
        "This is a simulated appointment. No appointment is submitted to Minnesota DVS or any county office.",

    coverageNotice:
        "This prototype includes selected metro-area offices, not every Minnesota DVS location.",

    dataNotice:
        "Office information comes from published sources. Confirm current hours and services with the official office before visiting."

};

/* ---------- 11. Resource Information ---------- */

const DVS_RESOURCES = [

    {
        id: "document-checklists",

        title: "Document Checklists",

        icon: "bi-list-check",

        description:
            "Prepare for your selected service using interactive document checklists."

    },

    {
        id: "real-id-guide",

        title: "Official REAL ID Requirements",

        icon: "bi-person-badge",

        description:
            "Review the official Minnesota REAL ID document requirements and acceptable forms of identification.",

        url: DVS_SOURCES.realId

    },

    {
        id: "forms",

        title: "Forms and Applications",

        icon: "bi-file-earmark-text",

        description:
            "Visit the official state service portal to locate application forms and online transactions.",

        url: DVS_SOURCES.online

    },

    {
        id: "driver-manuals",

        title: "Minnesota Driver's Manual",

        icon: "bi-book",

        description:
            "Study official driving rules, licensing requirements and road test preparation.",

        url: DVS_SOURCES.driverManual

    },

    {
        id: "new-residents",

        title: "New Minnesota Residents",

        icon: "bi-house-door",

        description:
            "Review license application requirements for new and returning Minnesota residents.",

        url: DVS_SOURCES.hennepinLicense

    },

    {
        id: "disability-application",

        title: "Disability Parking Application",

        icon: "bi-universal-access",

        description:
            "Access the official Minnesota disability parking certificate application.",

        url: DVS_SOURCES.disability

    },

    {
        id: "county-wait-times",

        title: "Official County Service Center Information",

        icon: "bi-clock-history",

        description:
            "Check official Hennepin County office hours, appointment options and walk-in service information.",

        url: DVS_SOURCES.hennepin

    },

    {
        id: "statewide-locations",

        title: "Statewide DVS Services",

        icon: "bi-geo-alt",

        description:
            "Use the official Minnesota DVS portal to locate offices beyond this prototype's coverage area.",

        url: DVS_SOURCES.online

    },

    {
        id: "accessibility",

        title: "Accessibility and Assistance",

        icon: "bi-universal-access",

        description:
            "Contact the official service provider for accessibility accommodations and language assistance.",

        url: DVS_SOURCES.state

    },

    {
        id: "contact",

        title: "Contact Minnesota DVS",

        icon: "bi-telephone",

        description:
            "Visit the official Minnesota DVS website for contact information and assistance.",

        url: DVS_SOURCES.state

    }

];

/* ---------- 12. Official Office Contact Information ---------- */

const DVS_CONTACTS = [

    {
        name: "Hennepin County Service Centers",

        phone: "612-348-8240",

        hours:
            "Monday-Friday, 8:00 AM-4:15 PM",

        email: "servicecenterinfo@hennepin.us",

        url: DVS_SOURCES.hennepin

    },

    {
        name: "Anoka County License Centers",

        phone: "763-324-2100",

        email: "uc-licensebureau-2100@co.anoka.mn.us",

        url: DVS_SOURCES.anoka

    },

    {
        name: "Richfield DMV",

        phone: "612-861-9730",

        hours:
            "Monday-Friday, 8:00 AM-4:00 PM",

        url: DVS_SOURCES.richfield

    },

    {
        name: "Minnesota DVS Disability Parking Assistance",

        phone: "651-297-3377",

        url: DVS_SOURCES.disability

    }

];

/* ---------- 13. Frequently Asked Questions ---------- */

const DVS_FAQS = [

    {
        question:
            "Can I renew my vehicle registration online?",

        answer:
            "Online vehicle tab renewal is available. Prepare your renewal and insurance information, then use an official renewal service.",

        source: DVS_SOURCES.hennepinTabs

    },

    {
        question:
            "Can I renew my driver's license entirely online?",

        answer:
            "Most regular Minnesota driver's license renewals require an office visit. You can prepare the application online before completing the required in-person steps.",

        source: DVS_SOURCES.anokaRenewal

    },

    {
        question:
            "What documents are required for REAL ID?",

        answer:
            "You generally need qualifying evidence of identity, birth date and lawful U.S. presence, two Minnesota residency documents, and knowledge of your Social Security number, subject to applicable exceptions. Additional name change documentation may be required.",

        source: DVS_SOURCES.realId

    },

    {
        question:
            "Does every DVS office provide the same services?",

        answer:
            "No. Some offices offer only motor vehicle transactions or limited licensing services. Driving tests are performed at authorized exam stations. Check the selected office's service restrictions.",

        source: DVS_SOURCES.richfield

    },

    {
        question:
            "Can I apply for REAL ID at Richfield DMV?",

        answer:
            "Richfield does not process new REAL ID applications or upgrades. It provides limited replacement services for qualifying existing licenses and identification cards.",

        source: DVS_SOURCES.richfield

    },

    {
        question:
            "Where can I take my road test?",

        answer:
            "Road tests are conducted at authorized Minnesota DVS exam stations. Ordinary county licensing centers may not provide testing. Use the official DVS portal to confirm exam locations and schedule a test.",

        source: DVS_SOURCES.online

    },

    {
        question:
            "Are the office locations real?",

        answer:
            "Yes. The prototype uses selected Minnesota offices listed in official government publications. Confirm current hours and services before visiting."

    },

    {
        question:
            "Are the displayed wait times live?",

        answer:
            "No. The displayed wait times are simulated for usability testing. Visit the official county website for current office information and appointment options.",

        source: DVS_SOURCES.hennepin

    },

    {
        question:
            "Does this website create a real DVS appointment?",

        answer:
            "No. Appointments created in this academic prototype are demonstrations only. Use the official state or county appointment system for an actual appointment."

    },

    {
        question:
            "Can I reschedule or cancel my demo appointment?",

        answer:
            "Yes. Use Manage Appointments to review, reschedule or cancel an appointment created within this prototype."

    },

    {
        question:
            "Why do some services not appear at every office?",

        answer:
            "The office filter uses published service information to help users identify locations that support their selected transaction. Confirm individual service restrictions with the office before visiting."

    },

    {
        question:
            "Does this prototype collect personal documents?",

        answer:
            "No. Do not enter Social Security numbers, driver's license numbers, payment information, identity documents or medical records."

    }

];

/* ---------- 14. Shared Data Functions ---------- */

function getServiceById(serviceId) {

    return DVS_SERVICES.find(

        service => service.id === serviceId

    ) || null;

}

function getOfficeById(officeId) {

    return DVS_OFFICES.find(

        office => office.id === officeId

    ) || null;

}

function getServicesByCategory(category) {

    return DVS_SERVICES.filter(

        service => service.category === category

    );

}

function getPopularServices() {

    return DVS_SERVICES.filter(

        service => service.popular

    );

}

function getAppointmentServices() {

    return DVS_SERVICES.filter(

        service => service.appointment

    );

}

function getOfficesForService(serviceId) {

    if (!serviceId || serviceId === "all") {

        return [...DVS_OFFICES];

    }

    return DVS_OFFICES.filter(

        office => office.services.includes(serviceId)

    );

}

function getOfficesByCounty(county) {

    if (!county || county === "all") {

        return [...DVS_OFFICES];

    }

    return DVS_OFFICES.filter(

        office => office.county.toLowerCase() ===

            county.toLowerCase()

    );

}

function normalizeSearch(value) {

    return String(value || "")

        .toLowerCase()

        .trim()

        .replace(/[’']/g, "")

        .replace(/[^a-z0-9\s]/g, " ")

        .replace(/\s+/g, " ");

}

function searchServices(query) {

    const term = normalizeSearch(query);

    if (!term) {

        return [];

    }

    const words = term.split(" ");

    return DVS_SERVICES.filter(service => {

        const searchableText = normalizeSearch([

            service.title,

            service.shortTitle,

            service.description,

            ...service.keywords

        ].join(" "));

        return words.every(

            word => searchableText.includes(word)

        );

    });

}

function searchOffices(query, serviceId = "all") {

    const term = normalizeSearch(query);

    const offices = getOfficesForService(serviceId);

    if (!term) {

        return offices;

    }

    return offices.filter(office => {

        const searchableText = normalizeSearch([

            office.name,

            office.address,

            office.city,

            office.county,

            office.zip

        ].join(" "));

        return searchableText.includes(term);

    });

}

function getWaitTimeClass(minutes) {

    if (minutes <= 10) {

        return "wait-short";

    }

    if (minutes <= 25) {

        return "wait-medium";

    }

    return "wait-long";

}

function getWaitTimeLabel(minutes) {

    if (minutes <= 10) {

        return "Short wait";

    }

    if (minutes <= 25) {

        return "Moderate wait";

    }

    return "Long wait";

}

function isValidZipCode(zip) {

    return /^\d{5}$/.test(

        String(zip).trim()

    );

}

/* ---------- 15. Distance Calculation ---------- */

/*
   Straight-line distance using geographic coordinates.

   Real coordinates must be supplied by a reliable
   geocoding source.

   No fictional distances are returned.
*/

function calculateDistanceMiles(origin, destination) {

    if (!origin || !destination) {

        return null;

    }

    const coordinates = [

        origin.lat,

        origin.lon,

        destination.lat,

        destination.lon

    ];

    if (!coordinates.every(

        value => typeof value === "number" &&

            Number.isFinite(value)

    )) {

        return null;

    }

    if (

        Math.abs(origin.lat) > 90 ||

        Math.abs(destination.lat) > 90 ||

        Math.abs(origin.lon) > 180 ||

        Math.abs(destination.lon) > 180

    ) {

        return null;

    }

    const earthRadiusMiles = 3958.8;

    const toRadians = degrees =>

        degrees * Math.PI / 180;

    const latitudeDifference = toRadians(

        destination.lat - origin.lat

    );

    const longitudeDifference = toRadians(

        destination.lon - origin.lon

    );

    const latitude1 = toRadians(origin.lat);

    const latitude2 = toRadians(destination.lat);

    const a =

        Math.sin(latitudeDifference / 2) ** 2 +

        Math.cos(latitude1) *

        Math.cos(latitude2) *

        Math.sin(longitudeDifference / 2) ** 2;

    const c = 2 * Math.asin(

        Math.sqrt(Math.min(1, a))

    );

    return Math.round(

        earthRadiusMiles * c * 10

    ) / 10;

}

function getDirectionsUrl(office) {

    if (!office || !office.address) {

        return DVS_CONFIG.officialWebsite;

    }

    return "https://www.google.com/maps/search/?api=1&query=" +

        encodeURIComponent(office.address);

}

/* ---------- 16. Browser Storage Helpers ---------- */

// Personal storage is isolated by account. Legacy unscoped data stays with guests.
function personalStorageKey(key) {
    const user = window.DVSAuth?.getCurrentUser();
    return user ? `${key}:user:${encodeURIComponent(user.id)}` : key;
}

function readStorage(key, fallback = null) {

    try {

        const value = localStorage.getItem(personalStorageKey(key));

        return value !== null

            ? JSON.parse(value)

            : fallback;

    } catch (error) {

        console.warn(

            "Unable to read saved data.",

            error

        );

        return fallback;

    }

}

function writeStorage(key, value) {

    try {

        localStorage.setItem(

            personalStorageKey(key),

            JSON.stringify(value)

        );

        return true;

    } catch (error) {

        console.warn(

            "Unable to save data.",

            error

        );

        return false;

    }

}

function removeStorage(key) {

    try {

        localStorage.removeItem(personalStorageKey(key));

        return true;

    } catch (error) {

        console.warn(

            "Unable to remove saved data.",

            error

        );

        return false;

    }

}

/* ---------- 17. Appointment Selection Helpers ---------- */

function getSavedSelection() {

    return readStorage(

        DVS_CONFIG.storageKeys.selection,

        {}

    ) || {};

}

function saveSelection(selection) {

    const currentSelection = getSavedSelection();

    const updatedSelection = {

        ...currentSelection,

        ...selection

    };

    return writeStorage(

        DVS_CONFIG.storageKeys.selection,

        updatedSelection

    );

}

function clearSelection() {

    return removeStorage(

        DVS_CONFIG.storageKeys.selection

    );

}

/* ---------- End of Centralized Data ---------- */
