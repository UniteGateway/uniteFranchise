import React, { useState } from "react";
import { ViewMode } from "../types";
import {
  Store,
  Sparkles,
  CheckCircle2,
  Image,
  Layers,
  FileText,
  Megaphone,
  Palette,
  Download,
  Share2,
  Eye,
  PenTool
} from "lucide-react";
import { Logo } from "./Logo";

interface StoreBrandingMockupProps {
  onSelectView: (view: ViewMode) => void;
}

export const StoreBrandingMockup: React.FC<StoreBrandingMockupProps> = ({ onSelectView }) => {
  const [storeName, setStoreName] = useState<string>("SHARMA ELECTRICALS");
  const [townName, setTownName] = useState<string>("JAIPUR");
  const [signColor, setSignColor] = useState<"emerald" | "dark" | "white">("emerald");

  const brandingAssets = [
    { title: "Official Signboard", desc: "Heavy-duty LED Glow Sign Board given as per site dimensions.", icon: Store, tag: "Board Given As Per Site" },
    { title: "Brochures & Catalogs", desc: "Printed product & solar solutions sales brochures for client meetings.", icon: FileText, tag: "Brochures Provided" },
    { title: "Marketing Flyers", desc: "Promotional flyers & marketing handouts for local newspaper & shop distribution.", icon: FileText, tag: "Flyers Provided" },
    { title: "Digital Marketing Support", desc: "Meta & Google lead generation ads, local SEO support & social media campaigns.", icon: Megaphone, tag: "Digital Marketing" },
    { title: "Sales Presentation Deck", desc: "Interactive presentation folder & tablet pitch deck for customers.", icon: Layers, tag: "Sales Tool" },
    { title: "Store Layout Guidance", desc: "3D architectural floorplan & product rack placement guidance.", icon: Palette, tag: "Store Setup" }
  ];

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4">
      <div className="container mx-auto max-w-6xl space-y-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-wider">
            Brand Identity Support
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            We Build Your Store Brand With You
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Transform your local shop into an elite, corporate-backed <strong className="text-slate-900 font-bold">Unite Solar Authorised Franchise Store</strong>.
          </p>
        </div>

        {/* INTERACTIVE SHOP MOCKUP GENERATOR */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-xl space-y-8">
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-100 pb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Eye className="w-5 h-5 text-emerald-600" />
                <span>Interactive Franchise Store Preview</span>
              </h2>
              <p className="text-xs text-slate-500">Type your existing business name to preview your new store front.</p>
            </div>

            {/* Customizer Controls */}
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div>
                <label className="text-[10px] font-bold text-slate-400 block uppercase">Shop Name:</label>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value.toUpperCase())}
                  className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs font-bold border border-slate-300 focus:outline-none focus:border-emerald-500"
                  placeholder="YOUR STORE NAME"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block uppercase">City / Location:</label>
                <input
                  type="text"
                  value={townName}
                  onChange={(e) => setTownName(e.target.value.toUpperCase())}
                  className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs font-bold border border-slate-300 focus:outline-none focus:border-emerald-500"
                  placeholder="CITY"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block uppercase">Board Style:</label>
                <div className="flex gap-1">
                  <button
                    onClick={() => setSignColor("emerald")}
                    className={`px-2.5 py-1 rounded text-[10px] font-bold ${signColor === "emerald" ? "bg-emerald-800 text-white" : "bg-slate-200 text-slate-700"}`}
                  >
                    Deep Green
                  </button>
                  <button
                    onClick={() => setSignColor("dark")}
                    className={`px-2.5 py-1 rounded text-[10px] font-bold ${signColor === "dark" ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-700"}`}
                  >
                    Midnight Black
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* SHOP MOCKUP VISUAL CONTAINER */}
          <div className="relative bg-slate-200 p-6 sm:p-12 rounded-3xl border border-slate-300 overflow-hidden shadow-inner">
            
            {/* Store Exterior Structure */}
            <div className="max-w-3xl mx-auto bg-slate-100 rounded-2xl border-4 border-slate-400 shadow-2xl overflow-hidden">
              
              {/* THE OFFICIAL UNITE SOLAR BRANDED SIGNBOARD */}
              <div
                className={`p-6 text-center border-b-4 border-slate-400 relative transition-colors duration-300 ${
                  signColor === "emerald"
                    ? "bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 text-white"
                    : "bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white"
                }`}
              >
                {/* Glow lights Effect */}
                <div className="absolute top-1 left-4 w-3 h-3 bg-emerald-400 rounded-full animate-ping opacity-75"></div>
                <div className="absolute top-1 right-4 w-3 h-3 bg-emerald-400 rounded-full animate-ping opacity-75"></div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 max-w-2xl mx-auto">
                  {/* Left: Official Logo */}
                  <div className="bg-white/95 p-2.5 rounded-xl shadow-md border border-white/20">
                    <Logo size="sm" variant="light" />
                  </div>

                  {/* Center: Authorised Franchise Badge & Partner Shop Name */}
                  <div className="text-center sm:text-right space-y-1">
                    <div className="inline-block bg-[#FF5D00] text-white text-[10px] font-black px-2.5 py-0.5 rounded uppercase tracking-wider shadow-xs">
                      AUTHORISED FRANCHISE PARTNER
                    </div>
                    <div className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase drop-shadow-md">
                      {storeName || "YOUR STORE NAME"}
                    </div>
                    <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-widest">
                      SOLAR PRODUCTS • HYBRID INVERTERS • PUMPS • ROOFTOP SOLUTIONS
                    </div>
                  </div>
                </div>

                {/* Sub-strip with City & Contact */}
                <div className="mt-4 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-300 font-semibold uppercase tracking-wider px-2">
                  <span>LOCATION: {townName || "LOCAL TERRITORY"}</span>
                  <span className="text-orange-400">POWERED BY UNITE SOLAR TECH ECOSYSTEM</span>
                </div>
              </div>

              {/* SHOP FRONT GLASS & DISPLAY WINDOW MOCKUP */}
              <div className="bg-slate-300 p-6 grid grid-cols-12 gap-4 items-stretch min-h-[200px]">
                
                {/* Left Window: Solar Module & Inverter Display */}
                <div className="col-span-5 bg-gradient-to-b from-slate-200 to-slate-300 border-2 border-slate-400 rounded-xl p-3 flex flex-col justify-between items-center text-center shadow-inner">
                  <span className="text-[10px] font-bold text-slate-600 bg-white px-2 py-0.5 rounded shadow-xs">
                    Solar Panel Display Stand
                  </span>
                  <div className="w-full h-24 bg-gradient-to-br from-blue-900 to-slate-900 rounded-lg border border-blue-500/40 p-2 text-white text-[9px] flex flex-col justify-between shadow-md">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-orange-400">UNITE TOPCon 550W</span>
                      <span className="bg-emerald-500 text-white text-[8px] px-1 rounded">22.8% Eff</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1 opacity-40">
                      <div className="h-4 bg-blue-400/30 rounded"></div>
                      <div className="h-4 bg-blue-400/30 rounded"></div>
                      <div className="h-4 bg-blue-400/30 rounded"></div>
                      <div className="h-4 bg-blue-400/30 rounded"></div>
                    </div>
                    <span className="text-[8px] text-slate-300 font-medium">Tier-1 High Efficiency Module</span>
                  </div>
                </div>

                {/* Center Doorway */}
                <div className="col-span-2 bg-slate-400/40 border-x-2 border-slate-400 flex flex-col items-center justify-end p-2">
                  <div className="w-full h-32 border-2 border-emerald-600/60 rounded-t-lg bg-emerald-500/10 flex items-center justify-center text-emerald-800 text-[10px] font-bold">
                    ENTRANCE
                  </div>
                </div>

                {/* Right Window: Hybrid Inverter & Battery Rack */}
                <div className="col-span-5 bg-gradient-to-b from-slate-200 to-slate-300 border-2 border-slate-400 rounded-xl p-3 flex flex-col justify-between items-center text-center shadow-inner">
                  <span className="text-[10px] font-bold text-slate-600 bg-white px-2 py-0.5 rounded shadow-xs">
                    Inverter & Lithium Battery Display
                  </span>
                  <div className="w-full space-y-1.5">
                    <div className="bg-slate-800 text-white text-[9px] p-2 rounded-md font-bold flex justify-between items-center">
                      <span>Unite 5kVA Hybrid Inverter</span>
                      <span className="text-emerald-400">Godrej Partner</span>
                    </div>
                    <div className="bg-emerald-900 text-white text-[9px] p-2 rounded-md font-bold flex justify-between items-center">
                      <span>Lithium-ion BESS Storage</span>
                      <span className="text-orange-400">10 Year Warranty</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>

            <div className="text-center mt-4">
              <span className="text-xs font-semibold text-slate-500 bg-white/80 px-4 py-1 rounded-full shadow-xs">
                ▲ Digital rendering of your store front with official Unite Solar glow signboard
              </span>
            </div>

          </div>

        </div>

        {/* BRANDING SUPPORT CARDS */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {brandingAssets.map((asset, idx) => {
            const IconC = asset.icon;
            return (
              <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-3 bg-emerald-100 text-emerald-800 rounded-2xl">
                    <IconC className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-200">
                    {asset.tag}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-base">{asset.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{asset.desc}</p>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="text-center pt-4">
          <button
            onClick={() => onSelectView("apply")}
            className="bg-[#FF5D00] hover:bg-orange-600 text-white px-8 py-4 rounded-2xl font-bold text-sm uppercase tracking-wider shadow-lg transition inline-flex items-center gap-2"
          >
            <Sparkles className="w-5 h-5" />
            <span>CLAIM YOUR STORE BRANDING & APPLY</span>
          </button>
        </div>

      </div>
    </div>
  );
};
