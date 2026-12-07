var translations = {
    en: {
        home: "Home",
        analytics: "Analytics",
        about: "About",
        routePlanning: "Route Planning",
        origin: "Fuel Facility",
        destination: "Fuel Station",
        calculate: "Calculate Routes",
        mapLayers: "Map Layers",
        facilities: "Fuel Facilities",
        stations: "Fuel Stations",
        hospitals: "Hospitals",
        fireStations: "Fire Stations",
        population: "Population Density",
        spatialAnalysis: "Spatial Analysis",
        bufferDistance: "Buffer Distance",
        analyze: "Analyze Routes",
        viewAnalytics: "View Analytics",
        simulation: "Vehicle Simulation",
        start: "Start Simulation",
        stop: "Stop Simulation",
        reset: "Reset",
        selectFacility: "Select facility",
        selectStation: "Select station",
        loading: "Loading geographic data...",
        ready: "Geographic data loaded",
        loadError: "Failed to load geographic data",
        unnamed: "Unnamed location",
        low: "Low density",
        medium: "Medium density",
        high: "High density",
        density: "Population density"
    },

    ar: {
        home: "الرئيسية",
        analytics: "التحليلات",
        about: "عن المشروع",
        routePlanning: "تخطيط المسار",
        origin: "منشأة الوقود",
        destination: "محطة الوقود",
        calculate: "حساب المسارات",
        mapLayers: "طبقات الخريطة",
        facilities: "منشآت الوقود",
        stations: "محطات الوقود",
        hospitals: "المستشفيات",
        fireStations: "مراكز الإطفاء",
        population: "الكثافة السكانية",
        spatialAnalysis: "التحليل المكاني",
        bufferDistance: "مسافة النطاق",
        analyze: "تحليل المسارات",
        viewAnalytics: "عرض التحليلات",
        simulation: "محاكاة الشاحنة",
        start: "بدء المحاكاة",
        stop: "إيقاف المحاكاة",
        reset: "إعادة تعيين",
        selectFacility: "اختر المنشأة",
        selectStation: "اختر المحطة",
        loading: "جاري تحميل البيانات الجغرافية...",
        ready: "تم تحميل البيانات الجغرافية",
        loadError: "تعذر تحميل البيانات الجغرافية",
        unnamed: "موقع بدون اسم",
        low: "كثافة منخفضة",
        medium: "كثافة متوسطة",
        high: "كثافة مرتفعة",
        density: "الكثافة السكانية"
    }
};

var currentLanguage = localStorage.getItem("language") || "en";

if (!translations[currentLanguage]) {
    currentLanguage = "en";
}

function t(key) {
    return translations[currentLanguage][key] || key;
}

function applyLanguage() {
    document.documentElement.lang = currentLanguage;
    document.documentElement.dir =
        currentLanguage === "ar" ? "rtl" : "ltr";

    var elements = document.querySelectorAll("[data-i18n]");

    for (var i = 0; i < elements.length; i++) {
        var key = elements[i].getAttribute("data-i18n");
        elements[i].textContent = t(key);
    }

    var languageBtn = document.getElementById("languageBtn");

    if (languageBtn) {
        languageBtn.textContent =
            currentLanguage === "en" ? "العربية" : "English";
    }

    if (typeof updateLocationNames === "function") {
        updateLocationNames();
    }

    if (typeof updateLegend === "function") {
        updateLegend();
    }
}

function changeLanguage() {
    currentLanguage = currentLanguage === "en" ? "ar" : "en";
    localStorage.setItem("language", currentLanguage);
    applyLanguage();
}

document.addEventListener("DOMContentLoaded", function () {
    applyLanguage();

    var button = document.getElementById("languageBtn");

    if (button) {
        button.addEventListener("click", changeLanguage);
    }
});



Object.assign(translations.en, {
    selectLocations: "Select a facility and a station first",
    calculating: "Calculating routes...",
    noRoutes: "No routes available",
    routesFound: "Available routes",
    routeError: "Unable to calculate routes",
    route: "Route",
    distance: "Distance",
    duration: "Estimated duration"
});

Object.assign(translations.ar, {
    selectLocations: "اختر منشأة ومحطة الوقود أولاً",
    calculating: "جاري حساب المسارات...",
    noRoutes: "لا توجد مسارات متاحة",
    routesFound: "المسارات المتاحة",
    routeError: "تعذر حساب المسارات",
    route: "المسار",
    distance: "المسافة",
    duration: "المدة المقدرة"
});



Object.assign(translations.en, {
    analyzing: "Analyzing geographic data...",
    analysisComplete: "Spatial analysis completed",
    analysisError: "Spatial analysis failed",
    estimatedPopulation: "Estimated population in buffer",
    highDensityAreas: "High-density areas",
    averageHospital: "Average nearest hospital distance",
    averageFire: "Average nearest fire station distance",
    nearestHospital: "Nearest hospital",
    nearestFire: "Nearest fire station",
    samplePoint: "Sample point",
    notAvailable: "Not available",
    analysisRequired: "Analyze routes again"
});

Object.assign(translations.ar, {
    analyzing: "جاري تحليل البيانات الجغرافية...",
    analysisComplete: "تم التحليل المكاني بنجاح",
    analysisError: "تعذر إجراء التحليل المكاني",
    estimatedPopulation: "السكان المقدّرون داخل النطاق",
    highDensityAreas: "مناطق الكثافة المرتفعة",
    averageHospital: "متوسط المسافة لأقرب مستشفى",
    averageFire: "متوسط المسافة لأقرب مركز إطفاء",
    nearestHospital: "أقرب مستشفى",
    nearestFire: "أقرب مركز إطفاء",
    samplePoint: "نقطة التحليل",
    notAvailable: "غير متاح",
    analysisRequired: "أعد تحليل المسارات"
});



Object.assign(translations.en, {
    simulationRunning: "Simulation running",
    traveledDistance: "Traveled distance",
    remainingDistance: "Remaining distance",
    progress: "Trip progress",
    tripCompleted: "Trip completed successfully"
});

Object.assign(translations.ar, {
    simulationRunning: "المحاكاة قيد التشغيل",
    traveledDistance: "المسافة المقطوعة",
    remainingDistance: "المسافة المتبقية",
    progress: "نسبة إتمام الرحلة",
    tripCompleted: "تم إتمام الرحلة بنجاح"
});


Object.assign(translations.en, {
    routeComparison: "Route Comparison",
    noAnalysis: "Calculate and analyze routes first.",
    analysisNotes: "Analysis Notes",
    populationCoverage: "Population Data Coverage",
    populationNote: "Population values are estimates based on WorldPop 2025. Coverage represents the part of the buffer intersecting available population cells.",
    emergencyNote: "Emergency facility distances are straight-line distances to mapped facilities, not response times.",
    routingNote: "OSRM provides general driving routes, not approved hazardous materials routes."
});

Object.assign(translations.ar, {
    routeComparison: "مقارنة المسارات",
    noAnalysis: "قم بحساب المسارات وتحليلها أولاً.",
    analysisNotes: "ملاحظات التحليل",
    populationCoverage: "تغطية البيانات السكانية",
    populationNote: "القيم السكانية تقديرية من بيانات WorldPop 2025. تمثل التغطية نسبة مساحة النطاق المتقاطعة مع الخلايا السكانية المتاحة.",
    emergencyNote: "مسافات مرافق الطوارئ هي مسافات جغرافية مباشرة للمرافق المسجلة وليست أزمنة استجابة.",
    routingNote: "يوفر OSRM مسارات قيادة عامة وليست مسارات معتمدة لنقل المواد الخطرة."
});



Object.assign(translations.en, {
    projectTitle: "GIS-Based Decision Support System for Hazardous Materials Transportation",
    projectOverview: "Project Overview",
    overviewText: "This project uses geographic information systems to support transportation planning by analyzing population density and emergency facility locations along road routes.",
    objectives: "Project Objectives",
    objective1: "Display geographic facilities on an interactive map.",
    objective2: "Calculate available transportation routes.",
    objective3: "Analyze population density around routes.",
    objective4: "Analyze proximity to emergency facilities.",
    objective5: "Compare routes and simulate vehicle movement.",
    dataSources: "Data Sources",
    osmSource: "Maps and geographic facilities.",
    worldpopSource: "Estimated population distribution.",
    osrmSource: "Road routing service.",
    technologies: "Technologies",
    limitations: "System Limitations",
    academicNote: "This system is an academic decision support prototype and does not guarantee transportation safety."
});

Object.assign(translations.ar, {
    projectTitle: "نظام دعم القرار الجغرافي لنقل المواد الخطرة",
    projectOverview: "نبذة عن المشروع",
    overviewText: "يستخدم المشروع نظم المعلومات الجغرافية لدعم تخطيط نقل المواد الخطرة من خلال تحليل الكثافة السكانية ومواقع مرافق الطوارئ على طول مسارات الطرق.",
    objectives: "أهداف المشروع",
    objective1: "عرض المرافق الجغرافية على خريطة تفاعلية.",
    objective2: "حساب مسارات النقل المتاحة.",
    objective3: "تحليل الكثافة السكانية حول المسارات.",
    objective4: "تحليل القرب من مرافق الطوارئ.",
    objective5: "مقارنة المسارات ومحاكاة حركة المركبة.",
    dataSources: "مصادر البيانات",
    osmSource: "الخرائط والمرافق الجغرافية.",
    worldpopSource: "التوزيع السكاني التقديري.",
    osrmSource: "خدمة حساب مسارات الطرق.",
    technologies: "التقنيات المستخدمة",
    limitations: "حدود النظام",
    academicNote: "هذا النظام نموذج أكاديمي لدعم القرار ولا يضمن سلامة عمليات النقل."
});
