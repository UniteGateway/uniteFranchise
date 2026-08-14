/**
 * UNITE SOLAR FRANCHISE - SOLAR DESIGN & SITE SURVEY SERVICE
 * Computes estimated solar generation, required shadow-free rooftop area, Bill of Materials (BOM), and ROI payback
 */

import { db, collection, addDoc, getDocs, query, where } from "../firebase/firestore.js";

export interface SolarSystemCalculationParams {
  monthlyBillAmount: number; // in INR
  averageTariffPerUnit?: number; // default ₹8 / kWh
  roofAreaSqFt: number;
  roofType: "RCC_FLAT" | "TIN_SHED" | "TILED" | "GROUND";
  state: string;
  sanctionedLoadKw?: number;
}

export interface SolarSystemDesignOutput {
  recommendedCapacityKw: number;
  panelCount: number;
  requiredAreaSqFt: number;
  isFeasibleForRoof: boolean;
  dailyGenerationKwh: number;
  monthlyGenerationKwh: number;
  annualGenerationKwh: number;
  estimatedCost: number;
  applicableSubsidies: number;
  netInvestment: number;
  monthlySavings: number;
  annualSavings: number;
  paybackPeriodYears: number;
  lifetimeCo2MitigatedTons: number; // 25 years
}

export class SolarDesignService {
  /**
   * Calculate recommended solar system sizing, generation and commercial ROI
   */
  static calculateSolarSystem(params: SolarSystemCalculationParams): SolarSystemDesignOutput {
    const tariff = params.averageTariffPerUnit || 8.0;
    const monthlyUnits = params.monthlyBillAmount / tariff;
    
    // Average 1 kWp solar system produces ~4.2 kWh/day in India (126 kWh/month)
    const rawCapacityKw = monthlyUnits / 126;
    // Round to nearest 0.5 kW
    const recommendedCapacityKw = Math.max(1, Math.round(rawCapacityKw * 2) / 2);

    // Modern 550W Module dimensions: ~2.5 sq. meters (approx 27 sq.ft)
    // Shadow-free required area = ~80 sq.ft per kWp
    const requiredAreaSqFt = recommendedCapacityKw * 80;
    const isFeasibleForRoof = params.roofAreaSqFt >= requiredAreaSqFt;

    const moduleWattage = 550;
    const panelCount = Math.ceil((recommendedCapacityKw * 1000) / moduleWattage);

    const dailyGenerationKwh = Math.round(recommendedCapacityKw * 4.3 * 10) / 10;
    const monthlyGenerationKwh = Math.round(dailyGenerationKwh * 30);
    const annualGenerationKwh = Math.round(dailyGenerationKwh * 365);

    // Approximate EPC benchmark pricing in India (~₹55,000 / kWp turnkey)
    const estimatedCost = recommendedCapacityKw * 55000;

    // PM Surya Ghar Muft Bijli Yojana Central Financial Assistance (CFA) subsidy
    // 1 kW = ₹30,000 | 2 kW = ₹60,000 | 3 kW and above = ₹78,000
    let applicableSubsidies = 0;
    if (recommendedCapacityKw >= 3) {
      applicableSubsidies = 78000;
    } else if (recommendedCapacityKw >= 2) {
      applicableSubsidies = 60000;
    } else if (recommendedCapacityKw >= 1) {
      applicableSubsidies = 30000;
    }

    const netInvestment = Math.max(0, estimatedCost - applicableSubsidies);
    const monthlySavings = Math.round(monthlyGenerationKwh * tariff);
    const annualSavings = Math.round(annualGenerationKwh * tariff);

    const paybackPeriodYears = annualSavings > 0 ? Math.round((netInvestment / annualSavings) * 10) / 10 : 4.0;
    const lifetimeCo2MitigatedTons = Math.round((annualGenerationKwh * 25 * 0.82) / 1000); // 0.82 kg CO2 / kWh

    return {
      recommendedCapacityKw,
      panelCount,
      requiredAreaSqFt,
      isFeasibleForRoof,
      dailyGenerationKwh,
      monthlyGenerationKwh,
      annualGenerationKwh,
      estimatedCost,
      applicableSubsidies,
      netInvestment,
      monthlySavings,
      annualSavings,
      paybackPeriodYears,
      lifetimeCo2MitigatedTons
    };
  }

  /**
   * Save Site Survey Record to Firestore
   */
  static async recordSiteSurvey(surveyData: {
    leadId?: string;
    customerId?: string;
    franchiseId?: string;
    conductedBy: string;
    roofAreaSqFt: number;
    roofType: string;
    monthlyBill: number;
    sanctionedLoadKw: number;
    gpsLatitude?: number;
    gpsLongitude?: number;
    shadingObstacles?: string;
    recommendedKw: number;
    surveyNotes?: string;
  }) {
    const calculation = SolarDesignService.calculateSolarSystem({
      monthlyBillAmount: surveyData.monthlyBill,
      roofAreaSqFt: surveyData.roofAreaSqFt,
      roofType: (surveyData.roofType as any) || "RCC_FLAT",
      state: "Rajasthan",
      sanctionedLoadKw: surveyData.sanctionedLoadKw
    });

    const surveyDoc = {
      ...surveyData,
      calculation,
      createdAt: new Date().toISOString()
    };

    const docRef = await addDoc(collection(db, "siteSurveys"), surveyDoc);
    return { id: docRef.id, ...surveyDoc };
  }
}
