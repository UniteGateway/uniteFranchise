export function generateLeadNumber(): string {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `US-LD-${year}-${randomDigits}`;
}

export function generateApplicationNumber(): string {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `US-FR-${year}-${randomDigits}`;
}

export function generateFranchiseNumber(): string {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `US-FRANCHISE-${randomDigits}`;
}

export function generateTicketNumber(): string {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `US-TKT-${randomDigits}`;
}

export function generateQuotationNumber(): string {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `US-QT-${randomDigits}`;
}

export function generateOrderNumber(): string {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `US-ORD-${randomDigits}`;
}

export function generateServiceNumber(): string {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `US-SVC-${randomDigits}`;
}
