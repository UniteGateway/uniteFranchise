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
  Search,
  PackageCheck,
} from "lucide-react";
import {
  LandingContainer,
  LandingHeader,
  LandingSection,
  PrimaryCta,
} from "./ui/landing";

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
    <LandingSection>
      <LandingContainer>
        <LandingHeader
          kicker="Catalogue"
          title={
            <>
              One franchise.
              <br />
              The full product line.
            </>
          }
          lead="Solar, storage, electrical and partner brands through the national supply desk. Availability follows current commercial arrangements and territory."
        />

        <div className="mb-10 rounded-[var(--r)] border border-[var(--accent-line)] bg-[var(--accent-weak)] px-4 py-3 text-[13px] leading-relaxed text-[var(--ink-2)]">
          Partner brands and stock are subject to Unite Solar’s current
          arrangements. Territory-wise availability applies.
        </div>

        <div className="mb-12">
          <div className="mb-4 flex items-baseline justify-between border-b border-[var(--ink)] pb-3">
            <p className="eyebrow">Partner brands</p>
            <p className="text-[12.5px] text-[var(--ink-4)]">
              {(partnerBrands || []).length} listed
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {(partnerBrands || []).map((brand, idx) => {
              const name = typeof brand === "string" ? brand : brand.name;
              const logo =
                typeof brand === "object" && brand.logo ? brand.logo : "";
              const category =
                typeof brand === "object" && brand.category
                  ? brand.category
                  : "Solar & Energy";
              const key =
                typeof brand === "object" && brand.id
                  ? brand.id
                  : `brand-${idx}`;

              return (
                <div
                  key={key}
                  className="rounded-[var(--r)] border border-[var(--line)] bg-[var(--surface)] p-4"
                >
                  <div className="flex h-12 items-center">
                    {logo ? (
                      <img
                        src={logo}
                        alt={name}
                        className="max-h-10 w-auto object-contain"
                      />
                    ) : (
                      <span className="numeral text-[20px] text-[var(--navy)]">
                        {name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-[13px] font-medium text-[var(--ink)]">
                    {name}
                  </h3>
                  <p className="mt-0.5 truncate text-[11.5px] text-[var(--ink-4)]">
                    {category}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {products.length > 0 && (
          <div className="mb-12">
            <div className="mb-4 flex flex-col gap-4 border-b border-[var(--ink)] pb-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="eyebrow">Authorised catalogue</p>
                <h2 className="font-display mt-2 text-[24px] leading-tight text-[var(--ink)]">
                  Live inventory for partners
                </h2>
              </div>
              <div className="relative w-full md:w-72">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-4)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search models, brands, SKU"
                  className="h-11 w-full rounded-[var(--r)] border border-[var(--line-strong)] bg-[var(--surface)] pl-9 pr-3 text-[14px] focus:border-[var(--navy)] focus:outline-none focus:ring-4 focus:ring-[var(--navy-50)]"
                />
              </div>
            </div>

            <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedCategory("All")}
                className={`h-9 shrink-0 rounded-[var(--r)] px-3 text-[13px] font-medium ${
                  selectedCategory === "All"
                    ? "bg-[var(--navy)] text-white"
                    : "border border-[var(--line-strong)] text-[var(--ink-2)] hover:bg-[var(--surface-inset)]"
                }`}
              >
                All ({products.length})
              </button>
              {productCategories.map((cat) => {
                const count = products.filter((p) => p.category === cat).length;
                if (count === 0) return null;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`h-9 shrink-0 rounded-[var(--r)] px-3 text-[13px] font-medium ${
                      selectedCategory === cat
                        ? "bg-[var(--navy)] text-white"
                        : "border border-[var(--line-strong)] text-[var(--ink-2)] hover:bg-[var(--surface-inset)]"
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((p) => (
                <article
                  key={p.id}
                  className="flex flex-col justify-between rounded-[var(--r)] border border-[var(--line)] bg-[var(--surface)] p-5"
                >
                  <div>
                    <div className="mb-4 flex h-40 items-center justify-center border border-[var(--line)] bg-[var(--ground)]">
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <PackageCheck
                          className="h-8 w-8 text-[var(--line-strong)]"
                          strokeWidth={1.5}
                        />
                      )}
                    </div>
                    <div className="flex items-baseline justify-between gap-2 text-[12px] text-[var(--ink-4)]">
                      <span className="font-mono">{p.sku}</span>
                      <span className="numeral text-[var(--navy)]">
                        {p.marginPercent}% margin
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-[15px] font-medium leading-snug text-[var(--ink)]">
                      {p.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-[12.5px] text-[var(--ink-3)]">
                      {p.description}
                    </p>
                    <p className="mt-3 text-[12.5px] text-[var(--ink-3)]">
                      {p.specifications} · {p.warrantyYears} yr warranty
                    </p>
                  </div>
                  <div className="mt-4 flex items-end justify-between border-t border-[var(--line)] pt-4">
                    <div>
                      <p className="text-[11.5px] text-[var(--ink-4)] line-through">
                        MRP ₹{(p.mrp ?? 0).toLocaleString("en-IN")}
                      </p>
                      <p className="numeral text-[18px] text-[var(--navy)]">
                        ₹
                        {(p.dealerPrice ?? p.sellingPrice ?? 0).toLocaleString(
                          "en-IN",
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectView?.("apply")}
                      className="h-9 rounded-[var(--r)] border border-[var(--line-strong)] px-3.5 text-[13px] font-medium text-[var(--ink)] hover:bg-[var(--surface-inset)]"
                    >
                      Apply to order
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <p className="py-10 text-center text-[13px] text-[var(--ink-3)]">
                No catalogue products match this filter.
              </p>
            )}
          </div>
        )}

        <div className="mb-4 flex items-baseline justify-between border-b border-[var(--ink)] pb-3">
          <p className="eyebrow">Categories</p>
          <p className="text-[12.5px] text-[var(--ink-4)]">
            {productCategories.length} lines
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {productCategories.map((cat, idx) => {
            const IconComp = categoryIcons[cat] || Sun;
            return (
              <article
                key={cat}
                className="rounded-[var(--r)] border border-[var(--line)] bg-[var(--surface)] p-5"
              >
                <p className="eyebrow">
                  {String(idx + 1).padStart(2, "0")}
                </p>
                <IconComp
                  className="mt-4 h-5 w-5 text-[var(--navy)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <h3 className="mt-3 text-[16px] font-medium text-[var(--ink)]">
                  {cat}
                </h3>
                <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--ink-3)]">
                  6–10% product margin · central stock · warranty through HQ.
                </p>
              </article>
            );
          })}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[var(--ink)] pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-[42ch] text-[15px] leading-relaxed text-[var(--ink-2)]">
            Offer{" "}
            {productCategories.length > 0
              ? `all ${productCategories.length}`
              : "the full range of"}{" "}
            product lines from the existing shop, without holding the warehouse.
          </p>
          <PrimaryCta onClick={() => onSelectView?.("apply")}>
            Start an application
          </PrimaryCta>
        </div>
      </LandingContainer>
    </LandingSection>
  );
};
