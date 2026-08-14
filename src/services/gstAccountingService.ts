/**
 * UNITE SOLAR FRANCHISE - GST & ACCOUNTING SERVICE
 * Accurate Indian GST Engine for Solar Modules (5%/12%), Inverters (18%), BESS (18%), EPC Works Contract (18%), and Franchise Fees (18%)
 */

import { db, collection, addDoc, doc, getDoc, updateDoc } from "../firebase/firestore.js";

export interface GSTCalculationResult {
  taxableAmount: number;
  gstRate: number;
  isInterState: boolean;
  cgstRate: number;
  cgstAmount: number;
  sgstRate: number;
  sgstAmount: number;
  igstRate: number;
  igstAmount: number;
  totalTax: number;
  grandTotal: number;
}

export interface TaxItem {
  name: string;
  hsnCode: string;
  taxableValue: number;
  gstRate: number; // e.g. 5, 12, 18
}

export class GSTService {
  /**
   * Determine whether transaction is Intra-state (CGST+SGST) or Inter-state (IGST)
   */
  static isInterState(originState: string, destinationState: string): boolean {
    if (!originState || !destinationState) return false;
    return originState.trim().toLowerCase() !== destinationState.trim().toLowerCase();
  }

  /**
   * Calculate GST breakdown for a single item or bulk items
   */
  static calculateGST(
    taxableAmount: number,
    gstRatePercent: number,
    originState: string = "Rajasthan",
    destinationState: string = "Rajasthan"
  ): GSTCalculationResult {
    const interState = GSTService.isInterState(originState, destinationState);
    const totalTax = Math.round((taxableAmount * (gstRatePercent / 100)) * 100) / 100;
    const grandTotal = Math.round((taxableAmount + totalTax) * 100) / 100;

    if (interState) {
      return {
        taxableAmount,
        gstRate: gstRatePercent,
        isInterState: true,
        cgstRate: 0,
        cgstAmount: 0,
        sgstRate: 0,
        sgstAmount: 0,
        igstRate: gstRatePercent,
        igstAmount: totalTax,
        totalTax,
        grandTotal
      };
    } else {
      const halfRate = gstRatePercent / 2;
      const halfTax = Math.round((totalTax / 2) * 100) / 100;
      return {
        taxableAmount,
        gstRate: gstRatePercent,
        isInterState: false,
        cgstRate: halfRate,
        cgstAmount: halfTax,
        sgstRate: halfRate,
        sgstAmount: halfTax,
        igstRate: 0,
        igstAmount: 0,
        totalTax,
        grandTotal
      };
    }
  }

  /**
   * Create a GST Tax Invoice Record in Firestore
   */
  static async generateGSTInvoice(params: {
    invoiceType: "FRANCHISE_FEE" | "TAX_INVOICE" | "SERVICE_COMMISSION" | "STOCK_PURCHASE";
    buyerGst?: string;
    buyerName: string;
    buyerAddress: string;
    buyerState: string;
    sellerState?: string;
    items: TaxItem[];
    franchiseId?: string;
    orderId?: string;
  }) {
    const sellerState = params.sellerState || "Rajasthan";
    const invoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    let subtotal = 0;
    let totalCgst = 0;
    let totalSgst = 0;
    let totalIgst = 0;
    let totalTax = 0;

    const calculatedItems = params.items.map(item => {
      const breakdown = GSTService.calculateGST(item.taxableValue, item.gstRate, sellerState, params.buyerState);
      subtotal += item.taxableValue;
      totalCgst += breakdown.cgstAmount;
      totalSgst += breakdown.sgstAmount;
      totalIgst += breakdown.igstAmount;
      totalTax += breakdown.totalTax;
      return {
        ...item,
        breakdown
      };
    });

    const grandTotal = Math.round((subtotal + totalTax) * 100) / 100;

    const invoiceDoc = {
      invoiceNumber,
      invoiceType: params.invoiceType,
      franchiseId: params.franchiseId || null,
      orderId: params.orderId || null,
      buyerName: params.buyerName,
      buyerGst: params.buyerGst || "UNREGISTERED",
      buyerAddress: params.buyerAddress,
      buyerState: params.buyerState,
      sellerState,
      items: calculatedItems,
      subtotal,
      totalCgst,
      totalSgst,
      totalIgst,
      totalTax,
      grandTotal,
      status: "ISSUED",
      issuedAt: new Date().toISOString()
    };

    const docRef = await addDoc(collection(db, "gstInvoices"), invoiceDoc);

    return {
      id: docRef.id,
      ...invoiceDoc
    };
  }
}
