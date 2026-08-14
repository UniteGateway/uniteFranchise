import { Router } from "express";
import {
  samplePartnerSummary,
  samplePartnerLeads,
  samplePartnerQuotations,
  sampleCustomerProfile,
  sampleCustomerTelemetry,
  sampleCustomerLedger,
  sampleCustomerDocuments,
  sampleCustomerTickets,
  sampleNationalMapMarkers,
  sampleMarketplaceListings,
  sampleFinancingPrograms,
  sampleStoreLaunchDossiers,
  sampleESignatureTransactions,
  sampleAIGovernanceLogs,
  sampleAISolarDesign,
  sampleAITerritoryExpansion,
  sampleAIInventoryForecasts,
  sampleKnowledgeArticles,
} from "../data/phase4Data.js";

const router = Router();

// Partner App APIs
router.get("/partner/summary", (_req, res) => {
  res.json({ success: true, data: samplePartnerSummary });
});

router.get("/partner/leads", (_req, res) => {
  res.json({ success: true, data: samplePartnerLeads, total: samplePartnerLeads.length });
});

router.post("/partner/leads", (req, res) => {
  const newLead = {
    id: `PL-00${Date.now()}`,
    ...req.body,
    createdDate: new Date().toISOString().split("T")[0],
    stage: "NEW",
  };
  res.status(201).json({ success: true, data: newLead });
});

router.get("/partner/quotations", (_req, res) => {
  res.json({ success: true, data: samplePartnerQuotations, total: samplePartnerQuotations.length });
});

// Customer Portal APIs
router.get("/customer/profile", (_req, res) => {
  res.json({ success: true, data: sampleCustomerProfile });
});

router.get("/customer/telemetry", (_req, res) => {
  res.json({ success: true, data: sampleCustomerTelemetry });
});

router.get("/customer/ledger", (_req, res) => {
  res.json({ success: true, data: sampleCustomerLedger });
});

router.get("/customer/documents", (_req, res) => {
  res.json({ success: true, data: sampleCustomerDocuments });
});

router.get("/customer/tickets", (_req, res) => {
  res.json({ success: true, data: sampleCustomerTickets });
});

// Ecosystem & Marketplace APIs
router.get("/maps/markers", (_req, res) => {
  res.json({ success: true, data: sampleNationalMapMarkers, total: sampleNationalMapMarkers.length });
});

router.get("/marketplace/listings", (_req, res) => {
  res.json({ success: true, data: sampleMarketplaceListings, total: sampleMarketplaceListings.length });
});

router.get("/financing/programs", (_req, res) => {
  res.json({ success: true, data: sampleFinancingPrograms });
});

router.get("/launch/dossiers", (_req, res) => {
  res.json({ success: true, data: sampleStoreLaunchDossiers });
});

router.get("/esign/transactions", (_req, res) => {
  res.json({ success: true, data: sampleESignatureTransactions });
});

// AI Engine & Governance APIs
router.get("/ai/governance-logs", (_req, res) => {
  res.json({ success: true, data: sampleAIGovernanceLogs, total: sampleAIGovernanceLogs.length });
});

router.get("/ai/solar-design", (_req, res) => {
  res.json({ success: true, data: sampleAISolarDesign });
});

router.get("/ai/territory-intelligence", (_req, res) => {
  res.json({ success: true, data: sampleAITerritoryExpansion });
});

router.get("/ai/inventory-forecast", (_req, res) => {
  res.json({ success: true, data: sampleAIInventoryForecasts });
});

router.get("/ai/knowledge-articles", (_req, res) => {
  res.json({ success: true, data: sampleKnowledgeArticles });
});

export default router;
