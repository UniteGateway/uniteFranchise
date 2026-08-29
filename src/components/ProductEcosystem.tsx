import React, { useState } from "react";
import { ViewMode, PartnerBrand, CatalogProduct } from "../types";
import {
  Sun,
  Zap,
  BatteryCharging,
  Layers,
  Lightbulb,
  Droplet,
  Car,
  Cpu,
  Plug,
  Gauge,
  ShoppingBag,
  Grid,
  Sparkles,
  Info,
  CheckCircle2,
  Search,
  Tag,
  ShieldCheck,
  PackageCheck,
  Check,
  ArrowRight,
} from "lucide-react";

interface ProductEcosystemProps {
  onSelectView?: (view: ViewMode) => void;
  productCategories?: string[];
  partnerBrands?: PartnerBrand[];
  products?: CatalogProduct[];
}

export const ProductEcosystem: React.FC<ProductEcosystemProps> = ({
  onSelectView,
  productCategories = [],
  partnerBrands = [],
  products = [],
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const categoryIcons: Record<string, any> = {
    "Solar Modules": Sun,
    "Solar Inverters": Zap,
    Batteries: BatteryCharging,
    "Solar Structures": Layers,
    "Solar Street Lights": Lightbulb,
    "Solar Water Pumps": Droplet,
    "EV Charging": Car,
    "BESS (Battery Storage)": Cpu,
    "Electrical Products": Plug,
    "Energy Solutions": Gauge,
    "Selected Partner Products": ShoppingBag,
    "Appliances / Other Partner Products": Grid,
  };

  const filteredProducts = products.filter((p) => {
    const matchesCategory =
      selectedCategory === "All" || p.category === selectedCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.specifications.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4">
      <div className="container mx-auto max-w-6xl space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-wider">
            Ecosystem Range
          </span>
          <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight">
            One Franchise. Multiple Product Opportunities.
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Unite Solar franchise partners get direct access to the entire range
            of solar, energy storage, electrical, and partner product categories
            handled through our national supply network.
          </p>
        </div>

        {/* IMPORTANT MANDATORY COMMERCIAL DISCLAIMER BANNER */}
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-xs font-medium flex items-start gap-3 shadow-xs">
          <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <strong className="font-bold">Commercial Note:</strong> Partner
            brands and product availability are subject to Unite Solar’s current
            commercial arrangements and territory-wise availability.
          </div>
        </div>

        {/* DYNAMIC PARTNER BRANDS SECTION */}
        <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-md space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Partner Brands & Strategic Alliances
              </h2>
              <p className="text-xs text-[var(--ink-3)]">
                Includes leading solar & electrical brands integrated into the
                Unite Solar ecosystem
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Dynamic Brand Catalog
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {(partnerBrands || []).map((brand, idx) => {
              const name = typeof brand === "string" ? brand : brand.name;
              // Empty rather than a stock photo: the render below falls back to a monogram, and
              // the shared Unsplash image made every brand tile look the same.
              const logo =
                typeof brand === "object" && brand.logo ? brand.logo : "";
              const category =
                typeof brand === "object" && brand.category
                  ? brand.category
                  : "Solar & Energy Solutions";
              const key =
                typeof brand === "object" && brand.id
                  ? brand.id
                  : `brand-${idx}`;

              return (
                <div
                  key={key}
                  className="p-4 bg-slate-50 rounded-lg border border-slate-200 text-center space-y-2 hover:border-emerald-500 transition group"
                >
                  <div className="h-16 w-full flex items-center justify-center overflow-hidden bg-white rounded-xl p-2 border border-slate-100">
                    {logo ? (
                      <img
                        src={logo}
                        alt={name}
                        className="max-h-12 w-auto object-contain group-hover:scale-105 transition"
                      />
                    ) : (
                      // Most brand rows carry no logo yet; a monogram beats a broken-image icon.
                      <span className="text-lg font-bold tracking-tight text-[var(--navy)]">
                        {name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-slate-900 text-xs">{name}</h3>
                  <span className="text-[10px] text-[var(--ink-3)] font-medium block truncate">
                    {category}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* LIVE PRODUCTS CATALOGUE SHOWCASE SECTION */}
        {products.length > 0 && (
          <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-md space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-600 tracking-wider">
                  Admin Managed Catalog
                </span>
                <h2 className="text-2xl font-semibold text-slate-900">
                  Authorized Product Catalogue
                </h2>
                <p className="text-xs text-[var(--ink-3)]">
                  Live inventory available for order by authorized franchise
                  partners
                </p>
              </div>

              {/* Search Bar */}
              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-[var(--ink-3)] absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search models, brands, SKU..."
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              <button
                onClick={() => setSelectedCategory("All")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
                  selectedCategory === "All"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                All Products ({products.length})
              </button>
              {productCategories.map((cat) => {
                const count = products.filter((p) => p.category === cat).length;
                if (count === 0) return null;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
                      selectedCategory === cat
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>

            {/* Product Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
              {filteredProducts.map((p) => (
                <div
                  key={p.id}
                  className="bg-slate-50 rounded-lg border border-slate-200 overflow-hidden hover:border-emerald-500 hover:shadow-sm transition flex flex-col justify-between group"
                >
                  <div className="p-4 space-y-3">
                    <div className="relative h-44 bg-white rounded-xl overflow-hidden border border-slate-100 flex items-center justify-center p-2">
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="max-h-full max-w-full object-contain group-hover:scale-105 transition duration-300"
                        />
                      ) : (
                        <PackageCheck
                          className="h-10 w-10 text-slate-300"
                          strokeWidth={1.5}
                        />
                      )}
                      <span className="absolute top-2 left-2 bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md">
                        {p.brand}
                      </span>
                      {p.featured && (
                        <span className="absolute top-2 right-2 bg-[var(--warn-weak)] text-[var(--warn)] text-[10px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5" /> Featured
                        </span>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-[var(--ink-3)] font-mono">
                        <span>SKU: {p.sku}</span>
                        <span className="text-emerald-700 font-bold bg-emerald-100 px-1.5 py-0.5 rounded">
                          {p.marginPercent}% Dealer Margin
                        </span>
                      </div>
                      <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2">
                        {p.name}
                      </h3>
                      <p className="text-[11px] text-[var(--ink-3)] line-clamp-2">
                        {p.description}
                      </p>
                    </div>

                    {/* Specs & Warranty */}
                    <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-[var(--ink-3)]">
                        <span>Specifications:</span>
                        <span className="font-bold text-slate-800">
                          {p.warrantyYears} Years Warranty
                        </span>
                      </div>
                      <p className="font-medium text-slate-800 text-[10px] line-clamp-2">
                        {p.specifications}
                      </p>
                    </div>
                  </div>

                  {/* Price & Action */}
                  <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-[var(--ink-3)] block line-through">
                        MRP: ₹{(p.mrp ?? 0).toLocaleString("en-IN")}
                      </span>
                      <div className="text-sm font-semibold text-emerald-800">
                        ₹
                        {(p.dealerPrice ?? p.sellingPrice ?? 0).toLocaleString(
                          "en-IN",
                        )}
                        <span className="text-[9px] font-normal text-[var(--ink-3)] ml-1">
                          (Franchise Rate)
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectView?.("apply")}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-xs transition"
                    >
                      <span>Order</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12 text-[var(--ink-3)] space-y-2">
                <Search className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-xs font-bold">
                  No catalog products match your filter.
                </p>
              </div>
            )}
          </div>
        )}

        {/* 12 PRODUCT CATEGORIES GRID */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-slate-900">
              All Product Categories
            </h2>
            <span className="text-xs font-bold text-[var(--ink-3)]">
              {productCategories.length} Categories Available
            </span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {productCategories.map((cat, idx) => {
              const IconComp = categoryIcons[cat] || Sun;
              return (
                <div
                  key={idx}
                  className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-500 transition space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                        <IconComp className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">
                        Cat 0{idx + 1}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-lg">{cat}</h3>

                    <ul className="space-y-1.5 text-xs text-slate-600">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Eligible for 6–10% product margins</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Central stock & logistics dispatch</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Full warranty & brand backing</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-700">
                    <span>Inquire Margin Terms</span>
                    <Sparkles className="w-4 h-4 text-orange-500" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="bg-emerald-950 text-white p-8 rounded-xl text-center space-y-4 shadow-sm">
          <h2 className="text-2xl font-semibold">
            Offer{" "}
            {productCategories.length > 0
              ? `all ${productCategories.length}`
              : "the full range of"}{" "}
            product categories in your local shop
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
            Become an authorized partner to sell top solar brands with zero
            inventory holding pressure.
          </p>
          <div>
            <button
              onClick={() => onSelectView?.("apply")}
              className="bg-[var(--cta)] hover:bg-orange-600 text-white px-8 py-4 rounded-lg font-bold text-sm uppercase tracking-wider shadow-sm transition inline-flex items-center gap-2"
            >
              <Sparkles className="w-5 h-5" />
              <span>START FRANCHISE APPLICATION NOW</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
