import crypto from "node:crypto";

/**
 * Business-facing numbers. Six decimal digits collide almost surely at ~10k rows
 * (birthday bound); 8 hex bytes is 4e9 and stays unique with a unique-index retry.
 */
function token(bytes = 4): string {
  return crypto.randomBytes(bytes).toString("hex").toUpperCase();
}

export function generateLeadNumber(): string {
  return `US-LD-${new Date().getFullYear()}-${token()}`;
}

export function generateApplicationNumber(): string {
  return `US-FR-${new Date().getFullYear()}-${token()}`;
}

export function generateFranchiseNumber(): string {
  return `US-FRANCHISE-${token()}`;
}

export function generateTicketNumber(): string {
  return `US-TKT-${token()}`;
}

export function generateQuotationNumber(): string {
  return `US-QT-${token()}`;
}

export function generateOrderNumber(): string {
  return `US-ORD-${token()}`;
}

export function generateServiceNumber(): string {
  return `US-SVC-${token()}`;
}
