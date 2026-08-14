export interface ScoringCriteria {
  cityTier?: "TIER_1" | "TIER_2" | "TIER_3" | "RURAL";
  yearsInBusiness?: string;
  investmentCapacity?: string;
  readyForFranchiseFee?: boolean;
  monthlyCustomerCount?: string;
  storeAreaSqFt?: number;
  ownershipType?: "OWNED" | "RENTED" | "LEASED";
  solarExperience?: string;
  hasSalesStaff?: boolean;
  hasTechnicians?: boolean;
}

export interface ScoreResult {
  totalScore: number;
  breakdown: {
    locationPotential: number; // Max 20
    businessExperience: number; // Max 15
    investmentCapacity: number; // Max 20
    customerNetwork: number; // Max 15
    storeInfrastructure: number; // Max 10
    solarExperience: number; // Max 10
    salesInstallationCapability: number; // Max 10
  };
  category: "HIGH_POTENTIAL" | "MEDIUM_POTENTIAL" | "DEVELOPMENT_REQUIRED";
}

export function calculateFranchisePotentialScore(criteria: ScoringCriteria): ScoreResult {
  let locationPotential = 14;
  if (criteria.cityTier === "TIER_1") locationPotential = 18;
  if (criteria.cityTier === "TIER_2") locationPotential = 20;
  if (criteria.cityTier === "TIER_3") locationPotential = 16;

  let businessExperience = 8;
  const years = parseInt(criteria.yearsInBusiness || "3", 10);
  if (years >= 10) businessExperience = 15;
  else if (years >= 5) businessExperience = 12;
  else if (years >= 2) businessExperience = 9;

  let investmentCapacity = 10;
  if (criteria.investmentCapacity?.includes("1 Crore")) investmentCapacity = 20;
  else if (criteria.investmentCapacity?.includes("50 Lakhs")) investmentCapacity = 18;
  else if (criteria.investmentCapacity?.includes("25–50") || criteria.investmentCapacity?.includes("25-50")) investmentCapacity = 16;
  else if (criteria.investmentCapacity?.includes("10–25") || criteria.investmentCapacity?.includes("10-25")) investmentCapacity = 14;
  else if (criteria.investmentCapacity?.includes("5–10") || criteria.investmentCapacity?.includes("5-10")) investmentCapacity = 11;

  if (criteria.readyForFranchiseFee) {
    investmentCapacity = Math.min(20, investmentCapacity + 2);
  }

  let customerNetwork = 8;
  const customers = parseInt(criteria.monthlyCustomerCount || "100", 10);
  if (customers >= 500) customerNetwork = 15;
  else if (customers >= 250) customerNetwork = 12;
  else if (customers >= 100) customerNetwork = 9;

  let storeInfrastructure = 6;
  const area = criteria.storeAreaSqFt || 250;
  if (area >= 500) storeInfrastructure = 10;
  else if (area >= 300) storeInfrastructure = 8;
  else if (area >= 150) storeInfrastructure = 6;

  if (criteria.ownershipType === "OWNED") {
    storeInfrastructure = Math.min(10, storeInfrastructure + 1);
  }

  let solarExpScore = 5;
  if (criteria.solarExperience === "DEALER" || criteria.solarExperience?.toLowerCase().includes("dealer")) solarExpScore = 10;
  else if (criteria.solarExperience === "INSTALLER" || criteria.solarExperience?.toLowerCase().includes("installer")) solarExpScore = 8;
  else if (criteria.solarExperience === "ELECTRICAL") solarExpScore = 7;

  let salesInstScore = 5;
  if (criteria.hasSalesStaff) salesInstScore += 3;
  if (criteria.hasTechnicians) salesInstScore += 2;
  salesInstScore = Math.min(10, salesInstScore);

  const totalScore = Math.min(
    100,
    locationPotential +
      businessExperience +
      investmentCapacity +
      customerNetwork +
      storeInfrastructure +
      solarExpScore +
      salesInstScore
  );

  let category: "HIGH_POTENTIAL" | "MEDIUM_POTENTIAL" | "DEVELOPMENT_REQUIRED" = "MEDIUM_POTENTIAL";
  if (totalScore >= 75) category = "HIGH_POTENTIAL";
  else if (totalScore < 50) category = "DEVELOPMENT_REQUIRED";

  return {
    totalScore,
    breakdown: {
      locationPotential,
      businessExperience,
      investmentCapacity,
      customerNetwork,
      storeInfrastructure,
      solarExperience: solarExpScore,
      salesInstallationCapability: salesInstScore
    },
    category
  };
}
