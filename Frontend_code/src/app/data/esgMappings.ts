// ESG Regulatory Mappings and Knowledge Base

// ESRS Topic Descriptions
export const ESRS_TOPICS = {
  E1: { code: "E1", name: "Climate change", category: "Environmental" },
  E2: { code: "E2", name: "Pollution", category: "Environmental" },
  E3: { code: "E3", name: "Water & marine resources", category: "Environmental" },
  E4: { code: "E4", name: "Biodiversity", category: "Environmental" },
  E5: { code: "E5", name: "Circular economy", category: "Environmental" },
  S1: { code: "S1", name: "Own workforce", category: "Social" },
  S2: { code: "S2", name: "Workers in value chain", category: "Social" },
  S3: { code: "S3", name: "Affected communities", category: "Social" },
  S4: { code: "S4", name: "Consumers & end-users", category: "Social" },
  G1: { code: "G1", name: "Business conduct", category: "Governance" },
  "E1 (Financed)": { code: "E1 (Financed)", name: "Climate change (Financed emissions)", category: "Environmental" },
  "E1-7": { code: "E1-7", name: "GHG intensity", category: "Environmental" },
};

// Country to National ESG Standard Mapping
export const COUNTRY_STANDARDS: Record<string, string> = {
  "Austria": "NaDiVeG",
  "Belgium": "Belgian Companies & Associations Code",
  "Bulgaria": "Bulgarian Commerce Act",
  "Croatia": "Croatian Accounting Act",
  "Cyprus": "Cyprus Companies Law",
  "Czech Republic": "Czech Accounting Act",
  "Denmark": "Danish Financial Statements Act",
  "Estonia": "Estonian Accounting Act",
  "Finland": "Finnish Accounting Act",
  "France": "DPEF",
  "Germany": "CSR-RUG",
  "Greece": "Greek Law 4403/2016",
  "Hungary": "Hungarian Accounting Act",
  "Ireland": "Irish Companies Act 2014",
  "Italy": "D.Lgs. 254/2016",
  "Latvia": "Latvian Annual Reports Act",
  "Lithuania": "Lithuanian Financial Reporting Law",
  "Luxembourg": "Luxembourg Law of 23 July 2016",
  "Malta": "Maltese Companies Act",
  "Netherlands": "Dutch Civil Code Book 2",
  "Poland": "Polish Accounting Act",
  "Portugal": "Portuguese Securities Code",
  "Romania": "Romanian OMPF 1938/2016",
  "Slovakia": "Slovak Accounting Act",
  "Slovenia": "Slovenian Companies Act",
  "Spain": "Spanish Law 11/2018",
  "Sweden": "Swedish Annual Accounts Act",
};

export const EU_COUNTRIES = Object.keys(COUNTRY_STANDARDS).sort();

// Improved Sector → Industry → ESRS Primary Mapping (based on regulatory guidance)
export const SECTOR_INDUSTRY_ESRS_MAPPING = {
  "Consumer Goods": {
    industries: {
      "Apparel, Accessories & Footwear": "E1, E5, S1, S2, G1",
      "Appliance Manufacturing": "E1, E5, S1, S2, G1",
      "Building Products & Furnishings": "E1, E2, E5, S1",
      "E-Commerce": "S4, S1, G1",
      "Household & Personal Products": "E1, E2, E5, S1",
      "Multiline & Specialty Retailers": "S4, S1, G1",
      "Toys & Sporting Goods": "S1, S2, E5",
    },
  },
  "Extractives & Minerals Processing": {
    industries: {
      "Coal Operations": "E1, E2, E3, E4, S1, G1",
      "Construction Materials": "E1, E2, E5",
      "Iron & Steel Producers": "E1, E2, E3",
      "Metals & Mining": "E1, E2, E3, E4",
      "Oil & Gas – Exploration & Production": "E1, E2, E3, S1",
      "Oil & Gas – Midstream": "E1, E2, E3",
      "Oil & Gas – Refining & Marketing": "E1, E2",
      "Oil & Gas – Services": "E1, E2",
    },
  },
  "Financials": {
    industries: {
      "Asset Management & Custody": "E1 (Financed), S1, S4, G1",
      "Commercial Banks": "E1 (Financed), S1, G1",
      "Consumer Finance": "S1, S4, G1",
      "Insurance": "E1 (Financed), S1",
      "Investment Banking & Brokerage": "S1, G1",
      "Mortgage Finance": "E1 (Financed), S1",
      "Security & Commodity Exchanges": "G1",
    },
  },
  "Food & Beverage": {
    industries: {
      "Agricultural Products": "E1, E2, E3, E5, S1, S2",
      "Alcoholic Beverages": "E1, E2, S1",
      "Food Retailers & Distributors": "S4, E1",
      "Meat, Poultry & Dairy": "E1, E2, E3, S1",
      "Non-Alcoholic Beverages": "E1, E3",
      "Processed Foods": "E1, E2",
      "Restaurants": "S1, S4",
      "Tobacco": "S1, G1",
    },
  },
  "Health Care": {
    industries: {
      "Biotechnology & Pharmaceuticals": "G1, S3, S4, E2",
      "Drug Retailers": "S4, S1",
      "Health Care Delivery": "S3, S1",
      "Health Care Distributors": "S1",
      "Managed Care": "S4",
      "Medical Equipment & Supplies": "E2, S3",
    },
  },
  "Infrastructure": {
    industries: {
      "Electric Utilities & Power Generators": "E1, E3, E1-7, S3",
      "Engineering & Construction": "E1, E2",
      "Gas Utilities & Distributors": "E1, E3",
      "Home Builders": "E1, E2",
      "Real Estate": "E1, E5",
      "Real Estate Services": "S1",
      "Waste Management": "E2, E3",
      "Water Utilities & Services": "E3",
    },
  },
  "Renewable Resources & Alternative Energy": {
    industries: {
      "Biofuels": "E1, E4, S3",
      "Forestry Management": "E4, E5",
      "Fuel Cells & Industrial Batteries": "E1",
      "Pulp & Paper Products": "E3, E5",
      "Solar Technology & Developers": "E1",
      "Wind Technology & Developers": "E1",
    },
  },
  "Resource Transformation": {
    industries: {
      "Aerospace & Defense": "E2, E1, E5, S2, G1",
      "Chemicals": "E1, E2, E3",
      "Containers & Packaging": "E5",
      "Electrical & Electronic Equipment": "E1",
      "Industrial Machinery & Goods": "E1",
    },
  },
  "Services": {
    industries: {
      "Advertising & Marketing": "S4, S1, E1, G1",
      "Casinos & Gaming": "S1, G1",
      "Education": "S3",
      "Hotels & Lodging": "E1, E3",
      "Leisure Facilities": "S1",
      "Media & Entertainment": "S4",
      "Professional & Commercial Services": "S1",
    },
  },
  "Technology & Communications": {
    industries: {
      "Electronic Manufacturing Services": "S4, E1, S2, S1",
      "Hardware": "E1",
      "Internet Media & Services": "S4",
      "Semiconductors": "E1, E2",
      "Software & IT Services": "S4",
      "Telecommunication Services": "E1",
    },
  },
  "Transportation": {
    industries: {
      "Air Freight & Logistics": "E1, E2, S1",
      "Airlines": "E1, E2",
      "Auto Parts": "E1",
      "Automobiles": "E1",
      "Car Rental & Leasing": "E1",
      "Cruise Lines": "E1, E3",
      "Marine Transportation": "E1",
      "Rail Transportation": "E1",
      "Road Transportation": "E1",
    },
  },
};

export const SECTORS = Object.keys(SECTOR_INDUSTRY_ESRS_MAPPING);

// ESRS Disclosure Requirements Knowledge Base
export const ESRS_DISCLOSURES = {
  E1: {
    name: "Climate Change",
    requirements: [
      { code: "E1-1", title: "Transition plan for climate mitigation" },
      { code: "E1-2", title: "Policies related to climate change" },
      { code: "E1-3", title: "Actions and resources for climate mitigation" },
      { code: "E1-4", title: "Climate targets" },
      { code: "E1-5", title: "Energy consumption" },
      { code: "E1-6", title: "Gross Scope 1, 2, 3 GHG emissions" },
      { code: "E1-7", title: "GHG intensity" },
      { code: "E1-8", title: "Internal carbon pricing" },
      { code: "E1-9", title: "Expected financial effects of climate risks" },
    ],
  },
  E2: {
    name: "Pollution",
    requirements: [
      { code: "E2-1", title: "Pollution policies" },
      { code: "E2-2", title: "Actions and resources" },
      { code: "E2-3", title: "Pollution targets" },
      { code: "E2-4", title: "Pollution to air, water, soil" },
      { code: "E2-5", title: "Substances of concern" },
    ],
  },
  E3: {
    name: "Water and Marine Resources",
    requirements: [
      { code: "E3-1", title: "Water policies" },
      { code: "E3-2", title: "Water management actions" },
      { code: "E3-3", title: "Water targets" },
      { code: "E3-4", title: "Water withdrawal" },
      { code: "E3-5", title: "Water consumption" },
    ],
  },
  E4: {
    name: "Biodiversity",
    requirements: [
      { code: "E4-1", title: "Biodiversity policies" },
      { code: "E4-2", title: "Biodiversity actions" },
      { code: "E4-3", title: "Biodiversity targets" },
      { code: "E4-4", title: "Sites near protected areas" },
      { code: "E4-5", title: "Biodiversity impacts" },
    ],
  },
  E5: {
    name: "Circular Economy",
    requirements: [
      { code: "E5-1", title: "Resource use policies" },
      { code: "E5-2", title: "Circular economy actions" },
      { code: "E5-3", title: "Resource inflows" },
      { code: "E5-4", title: "Resource outflows" },
      { code: "E5-5", title: "Waste generation" },
    ],
  },
  S1: {
    name: "Own Workforce",
    requirements: [
      { code: "S1-1", title: "Workforce policies" },
      { code: "S1-2", title: "Workforce engagement" },
      { code: "S1-3", title: "Workforce actions" },
      { code: "S1-4", title: "Workforce targets" },
      { code: "S1-5", title: "Workforce characteristics" },
      { code: "S1-6", title: "Collective bargaining coverage" },
      { code: "S1-7", title: "Diversity metrics" },
      { code: "S1-8", title: "Wage metrics" },
      { code: "S1-9", title: "Health and safety" },
    ],
  },
  S2: {
    name: "Workers in Value Chain",
    requirements: [
      { code: "S2-1", title: "Supplier labour policies" },
      { code: "S2-2", title: "Supplier engagement" },
      { code: "S2-3", title: "Risk mitigation actions" },
      { code: "S2-4", title: "Supplier labour violations" },
    ],
  },
  S3: {
    name: "Affected Communities",
    requirements: [
      { code: "S3-1", title: "Community engagement policies" },
      { code: "S3-2", title: "Community risk management" },
      { code: "S3-3", title: "Impact mitigation" },
    ],
  },
  S4: {
    name: "Consumers and End Users",
    requirements: [
      { code: "S4-1", title: "Product safety policies" },
      { code: "S4-2", title: "Consumer engagement" },
      { code: "S4-3", title: "Product incidents" },
    ],
  },
  G1: {
    name: "Business Conduct",
    requirements: [
      { code: "G1-1", title: "Business ethics policies" },
      { code: "G1-2", title: "Anti-corruption programs" },
      { code: "G1-3", title: "Whistleblower mechanisms" },
      { code: "G1-4", title: "Political lobbying" },
      { code: "G1-5", title: "Anti-competitive behaviour" },
      { code: "G1-6", title: "Payment practices" },
    ],
  },
};

// Auto-selected standards (always included)
export const AUTO_SELECTED_STANDARDS = [
  { id: "csrd", name: "CSRD", description: "Corporate Sustainability Reporting Directive" },
  { id: "esrs-1", name: "ESRS 1", description: "General Requirements" },
  { id: "esrs-2", name: "ESRS 2", description: "General Disclosures" },
  { id: "eu-taxonomy", name: "EU Taxonomy", description: "EU Taxonomy Regulation" },
];

// Helper function to get ESRS topics for selected industries
export function getESRSTopicsForIndustries(
  selectedSectors: string[],
  selectedIndustries: string[]
): string[] {
  const esrsSet = new Set<string>();
  
  selectedIndustries.forEach((industry) => {
    for (const sector of selectedSectors) {
      const sectorData = SECTOR_INDUSTRY_ESRS_MAPPING[sector];
      if (sectorData && sectorData.industries[industry]) {
        const esrs = sectorData.industries[industry];
        esrs.split(",").forEach((e) => esrsSet.add(e.trim()));
        break;
      }
    }
  });
  
  return Array.from(esrsSet).sort();
}

// Helper function to get all applicable standards
export function getApplicableStandards(
  country: string,
  sectors: string[],
  industries: string[]
): {
  nationalStandard: string | null;
  autoSelected: typeof AUTO_SELECTED_STANDARDS;
  esrsTopics: Array<{ code: string; name: string; category: string }>;
} {
  const nationalStandard = COUNTRY_STANDARDS[country] || null;
  const esrsTopicCodes = getESRSTopicsForIndustries(sectors, industries);
  
  const esrsTopics = esrsTopicCodes.map((code) => {
    const topic = ESRS_TOPICS[code];
    return topic || { code, name: code, category: "Unknown" };
  });
  
  return {
    nationalStandard,
    autoSelected: AUTO_SELECTED_STANDARDS,
    esrsTopics,
  };
}
