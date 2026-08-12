import jsPDF from "jspdf";

export interface ProspectusConfig {
  franchiseFee: number;
  districtFranchiseFee?: number;
  serviceProfitShare: number;
  districtServiceProfitShare?: number;
  billSavingsProfitShare?: number;
  districtBillSavingsProfitShare?: number;
  productMarginMin: number;
  productMarginMax: number;
}

export function generateProspectusPDF(config: ProspectusConfig) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });

  const primaryColor = [6, 95, 70]; // Emerald 800
  const secondaryColor = [255, 93, 0]; // Unite Solar Orange #FF5D00
  const darkSlate = [15, 23, 42]; // Slate 900
  const lightBg = [248, 250, 252]; // Slate 50
  const textDark = [30, 41, 59]; // Slate 800
  const textMuted = [100, 116, 139]; // Slate 500

  // PAGE 1: HEADER & OVERVIEW
  // Top Banner Accent
  doc.setFillColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.rect(0, 0, 210, 32, "F");

  // Orange Top Line
  doc.setFillColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.rect(0, 0, 210, 3, "F");

  // Title in Header
  doc.setTextColor(255, 255, 255);
  doc.setFont("helpline", "bold");
  doc.setFontSize(20);
  doc.text("UNITE SOLAR", 14, 15);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(255, 93, 0);
  doc.text("OFFICIAL FRANCHISE PROSPECTUS & INVESTMENT GUIDE", 14, 22);

  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225);
  doc.text("Helpline: +91 96676 60773  |  Email: uniterealbricks@gmail.com", 130, 22, { align: "right" });

  let y = 40;

  // Introduction Box
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.roundedRect(14, y, 182, 22, 3, 3, "F");
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, y, 182, 22, 3, 3, "D");

  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("Empowering India's Clean Energy Transition", 18, y + 7);

  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  const introText = "Unite Solar offers entrepreneurial partners a high-growth solar franchise model with complete corporate support, dual revenue streams from EPC installations and products, and technology-driven CRM tools.";
  doc.text(introText, 18, y + 13, { maxWidth: 174 });

  y += 28;

  // SECTION 1: INVESTMENT TIERS & COMMERCIAL RIGHTS
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(14, y, 182, 7, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("1. FRANCHISE INVESTMENT MODELS & COMMERCIAL TERMS", 18, y + 5);

  y += 11;

  // Card 1: Unit Store Franchise
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(209, 250, 229);
  doc.roundedRect(14, y, 88, 58, 3, 3, "FD");

  doc.setFillColor(236, 253, 245);
  doc.roundedRect(14, y, 88, 10, 3, 3, "F");
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFontSize(9.5);
  doc.setFont("helvetica", "bold");
  doc.text("UNIT STORE FRANCHISE", 18, y + 6.5);

  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.setFontSize(13);
  doc.text(`₹${(config.franchiseFee / 100000).toFixed(1)} Lakhs`, 18, y + 17);
  doc.setFontSize(7.5);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text("5-Year Licence Fee", 18, y + 21);

  doc.setFontSize(8);
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.setFont("helvetica", "bold");
  doc.text("Commercial Terms:", 18, y + 28);

  doc.setFont("helvetica", "normal");
  doc.text(`• ${config.serviceProfitShare}% Net Profit Share on Services`, 18, y + 33);
  doc.text(`• ${config.billSavingsProfitShare ?? 30}% Power Bill Savings Share`, 18, y + 38);
  doc.text(`• ${config.productMarginMin}%–${config.productMarginMax}% Product Distribution Margins`, 18, y + 43);
  doc.text("• Store Signboard (As per site size)", 18, y + 48);
  doc.text("• Marketing Kit (Brochures & Flyers)", 18, y + 53);

  // Card 2: District Master Rights
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(254, 215, 170);
  doc.roundedRect(108, y, 88, 58, 3, 3, "FD");

  doc.setFillColor(255, 247, 237);
  doc.roundedRect(108, y, 88, 10, 3, 3, "F");
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.setFontSize(9.5);
  doc.setFont("helvetica", "bold");
  doc.text("DISTRICT MASTER RIGHTS", 112, y + 6.5);

  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.setFontSize(13);
  const districtFee = config.districtFranchiseFee ?? 1000000;
  doc.text(`₹${(districtFee / 100000).toFixed(1)} Lakhs`, 112, y + 17);
  doc.setFontSize(7.5);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text("5-Year Territory Master Licence", 112, y + 21);

  doc.setFontSize(8);
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.setFont("helvetica", "bold");
  doc.text("District Rights & Privileges:", 112, y + 28);

  doc.setFont("helvetica", "normal");
  doc.text(`• ${config.districtServiceProfitShare ?? 25}% Net Profit Share on Services`, 112, y + 33);
  doc.text(`• ${config.districtBillSavingsProfitShare ?? 50}% Power Bill Net Savings Share`, 112, y + 38);
  doc.text("• Exclusive District Territory Allocation", 112, y + 43);
  doc.text("• Priority Corporate Leads Allotment", 112, y + 48);
  doc.text("• 12.5% Inter-Territorial Lead Revenue", 112, y + 53);

  y += 65;

  // SECTION 2: PRODUCT CATEGORIES & REVENUE STREAMS
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(14, y, 182, 7, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("2. ELIGIBLE PRODUCT CATEGORIES & SOLAR ECOSYSTEM", 18, y + 5);

  y += 11;

  const categories = [
    { title: "Solar PV Modules", desc: "Mono PERC, TOPCon & Bifacial Panels" },
    { title: "Solar Inverters", desc: "On-Grid, Off-Grid & Hybrid String Inverters" },
    { title: "Energy Storage", desc: "Lithium-ion & Tubular Solar Batteries" },
    { title: "Solar Pumps & EV", desc: "Agriculture Water Pumps & AC/DC EV Chargers" }
  ];

  let catX = 14;
  categories.forEach((cat, idx) => {
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(catX, y, 42.5, 22, 2, 2, "F");
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(catX, y, 42.5, 22, 2, 2, "D");

    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.text(cat.title, catX + 3, y + 6);

    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.text(cat.desc, catX + 3, y + 12, { maxWidth: 36.5 });

    catX += 46.5;
  });

  y += 28;

  // SECTION 3: CORPORATE SUPPORT SYSTEM (8 PILLARS)
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(14, y, 182, 7, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("3. 8-PILLAR CORPORATE BUSINESS SUPPORT SYSTEM", 18, y + 5);

  y += 11;

  const pillars = [
    { name: "Unite Sales CRM", desc: "Lead pipeline, instant quote generation & follow-ups" },
    { name: "Inventory Engine", desc: "Real-time stock tracking & logistics dispatch" },
    { name: "Central Customer Care", desc: "Toll-free customer hotline & service ticketing" },
    { name: "Technical Installation", desc: "On-site certified engineering & execution teams" },
    { name: "System Design & SLD", desc: "Engineering diagrams & net-metering documentation" },
    { name: "MSME Training Program", desc: "Store staff training, sales skills & technical guidance" },
    { name: "Bank Finance Assistance", desc: "Customer EMI options & tie-ups with leading lenders" },
    { name: "PM Surya Ghar Assistance", desc: "Government portal upload & direct subsidy processing" }
  ];

  let pillarY = y;
  pillars.forEach((p, idx) => {
    const isRight = idx % 2 === 1;
    const posX = isRight ? 108 : 14;

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(posX, pillarY, 88, 12, 2, 2, "FD");

    doc.setFillColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.circle(posX + 4, pillarY + 6, 1.5, "F");

    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.text(p.name, posX + 8, pillarY + 5);

    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.text(p.desc, posX + 8, pillarY + 9.5, { maxWidth: 78 });

    if (isRight) {
      pillarY += 14;
    }
  });

  y = pillarY + 4;

  // PAGE FOOTER - PAGE 1
  doc.setFillColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.rect(0, 282, 210, 15, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text("UNITE SOLAR FRANCHISE HEADQUARTERS", 14, 290);

  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(148, 163, 184);
  doc.text("Corporate Helpline: +91 96676 60773  |  www.unitesolar.in", 196, 290, { align: "right" });

  // PAGE 2: STEPS TO JOIN & LEGAL DISCLAIMER
  doc.addPage();

  // Page 2 Header
  doc.setFillColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.rect(0, 0, 210, 20, "F");

  doc.setFillColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.rect(0, 0, 210, 2, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("UNITE SOLAR - ONBOARDING & TERMS", 14, 13);

  let p2Y = 28;

  // SECTION 4: 4-STEP ONBOARDING PROCESS
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(14, p2Y, 182, 7, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("4. FRANCHISE ONBOARDING & LAUNCH STEPS", 18, p2Y + 5);

  p2Y += 12;

  const onboardingSteps = [
    { step: "01", title: "Submit Store Site Survey & Application", desc: "Fill out the multi-step online application with proposed store photos and location details." },
    { step: "02", title: "Site Verification & Due Diligence", desc: "Zonal representative conducts physical site survey and evaluates district market potential." },
    { step: "03", title: "Licence Agreement & Branding Kit Dispatch", desc: "Signing of 5-year franchise agreement and dispatch of store signage and marketing collateral." },
    { step: "04", title: "CRM Onboarding & Grand Store Launch", desc: "Complete CRM portal setup, staff MSME training, stock allocation, and official store inauguration." }
  ];

  onboardingSteps.forEach((s) => {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(14, p2Y, 182, 16, 2, 2, "FD");

    // Step Number Box
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.roundedRect(18, p2Y + 2.5, 11, 11, 2, 2, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text(s.step, 23.5, p2Y + 9.5, { align: "center" });

    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text(s.title, 33, p2Y + 6.5);

    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.text(s.desc, 33, p2Y + 12);

    p2Y += 19;
  });

  p2Y += 5;

  // SECTION 5: CONTACT & APPLICATION SUMMARY
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(14, p2Y, 182, 7, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("5. CORPORATE HELPLINE & ZONAL DESK", 18, p2Y + 5);

  p2Y += 12;

  doc.setFillColor(255, 247, 237);
  doc.setDrawColor(254, 215, 170);
  doc.roundedRect(14, p2Y, 182, 32, 3, 3, "FD");

  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("Ready to become a Unite Solar Franchise Partner?", 20, p2Y + 8);

  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.text("Apply online at our official portal or contact our Zonal Business Team directly:", 20, p2Y + 15);

  doc.setFont("helvetica", "bold");
  doc.text("Direct Helpline: +91 96676 60773", 20, p2Y + 22);
  doc.text("Email Enquiries: uniterealbricks@gmail.com", 20, p2Y + 27);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text("Official Portal: www.unitesolar.in", 120, p2Y + 22);

  p2Y += 40;

  // DISCLAIMER BOX
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, p2Y, 182, 28, 2, 2, "F");
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, p2Y, 182, 28, 2, 2, "D");

  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "bold");
  doc.text("DISCLAIMER & TERMS:", 18, p2Y + 5.5);

  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  const disclaimerText = "This document is for informational purposes only and does not constitute a binding contract. Franchise allocation is subject to store site verification, territory availability, and execution of the formal 5-Year Franchise Licence Agreement. Revenue figures and profit shares are indicative estimates based on standard project tariffs and category margins.";
  doc.text(disclaimerText, 18, p2Y + 10, { maxWidth: 174 });

  // Page 2 Footer
  doc.setFillColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.rect(0, 282, 210, 15, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text("UNITE SOLAR  |  OFFICIAL PROSPECTUS 2026", 14, 290);

  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(148, 163, 184);
  doc.text("Page 2 of 2", 196, 290, { align: "right" });

  // Save / Download PDF
  doc.save("Unite_Solar_Franchise_Prospectus.pdf");
}
