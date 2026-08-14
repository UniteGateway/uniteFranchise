import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "3000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  jwtSecret: process.env.JWT_SECRET || "unite-solar-super-secret-jwt-key-2026",
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || "unite-solar-super-secret-refresh-key-2026",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  databaseUrl: process.env.DATABASE_URL || "",
  appUrl: process.env.APP_URL || "http://localhost:3000",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
  
  // Default commercial settings snapshot
  defaultCommercial: {
    franchiseFee: 500000,
    districtFranchiseFee: 1000000,
    serviceProfitShare: 20,
    districtServiceProfitShare: 25,
    billSavingsProfitShare: 30,
    districtBillSavingsProfitShare: 50,
    productMarginMin: 6,
    productMarginMax: 10
  }
};
