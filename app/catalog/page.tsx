"use client";

import React, { useEffect, useState } from "react";
import { Search, Settings, ChevronLeft, SlidersHorizontal, ShoppingCart, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function Catalog() {
  const [products, setProducts] = useState<any[]>([]);
  const [vertical, setVertical] = useState("Textile");
  const [activeCategory, setActiveCategory] = useState("All");
  const [cart, setCart] = useState<Record<number, number>>({});

  useEffect(() => {
    // On load, grab the processed data from sessionStorage
    const stored = sessionStorage.getItem("haksfurn_catalog_data");
    const storedVertical = sessionStorage.getItem("haksfurn_vertical");
    
    if (storedVertical) setVertical(storedVertical);
    
    if (stored) {
      try {
        setProducts(JSON.parse(stored));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const getBranding = () => {
    switch(vertical) {
      case "Furniture": return { title: "Luxe Living", sub: "Furniture Studio", slogan: "Curating the finest modern & classic furniture pieces for luxury homes." };
      case "Lighting": return { title: "Lumina", sub: "Lighting Gallery", slogan: "Illuminating spaces with premium chandeliers, pendants, and sconces." };
      case "Wallpaper": return { title: "Artisan", sub: "Wallcoverings", slogan: "Transforming walls with bespoke patterns, murals, and textures." };
      default: return { title: "Designers Resource", sub: "Textile Pvt. Ltd.", slogan: "Curating India's finest drapery, sheers, silks, upholstery & wallcoverings — one catalogue at a time." };
    }
  };

  const brand = getBranding();

  // Dynamic Data Calculations
  const uniqueCategories = Array.from(new Set(products.map(p => p.category || "General")));
  const filteredProducts = activeCategory === "All" ? products : products.filter(p => (p.category || "General") === activeCategory);

  const totalCartItems = Object.values(cart).reduce((a, b) => a + b, 0);

  const handleAddToCart = (index: number) => {
    setCart(prev => ({ ...prev, [index]: (prev[index] || 0) + 1 }));
  };

  const handleRemoveFromCart = (index: number) => {
    setCart(prev => {
      const newCart = { ...prev };
      if (newCart[index] > 1) {
        newCart[index]--;
      } else {
        delete newCart[index];
      }
      return newCart;
    });
  };

  return (
    <main className="min-h-screen bg-[#F7F3EC] text-[#23201C] font-sans pb-24 relative overflow-x-hidden">
      
      {/* ===== Top App Bar ===== */}
      <div className="sticky top-0 z-40 bg-[#F7F3EC]/85 backdrop-blur-md border-b border-[#E8E0D2]">
        <div className="max-w-[480px] mx-auto flex items-center gap-2.5 px-4 py-2.5">
          <Link href="/" className="w-9 h-9 rounded-xl flex items-center justify-center text-[#4A443C] active:scale-90 active:bg-[#F1EADD] transition-all">
            <ChevronLeft size={22} />
          </Link>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-[34px] h-[34px] rounded-lg bg-[#8A2E3D] flex items-center justify-center shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]">
              <span className="font-serif text-white font-semibold text-lg leading-none">{brand.title.charAt(0)}</span>
            </div>
            <div className="flex flex-col min-w-0">
              <b className="font-serif font-semibold text-[15px] leading-tight whitespace-nowrap overflow-hidden text-ellipsis">{brand.title}</b>
              <small className="text-[10px] text-[#867C6E] tracking-[1.2px] uppercase font-semibold">Collection 2026</small>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <button className="w-9 h-9 rounded-xl flex items-center justify-center text-[#4A443C] active:scale-90 active:bg-[#F1EADD] transition-all">
              <Settings size={20} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[480px] mx-auto relative">
        
        {/* ===== Hero ===== */}
        <section className="px-[18px] pt-5 pb-3.5 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[5px] opacity-50" style={{ background: "repeating-linear-gradient(90deg, #8A2E3D 0 9px, transparent 9px 18px)" }}></div>
          <div className="inline-flex items-center gap-[7px] text-[10.5px] font-bold tracking-[1.6px] uppercase text-[#8A2E3D] mb-2.5">
            <div className="w-[5px] h-[5px] rounded-full bg-[#8A2E3D] animate-pulse"></div>
            A PRODUCT BY TEAM HARESH KAWEDIA
          </div>
          <h1 className="font-serif font-semibold text-[28px] leading-[1.05] tracking-[-0.4px] mb-2 text-[#23201C]">
            {brand.title} <i className="text-[#8A2E3D] font-medium not-italic italic">{brand.sub}</i>
          </h1>
          <p className="m-0 text-[#4A443C] text-[13.5px] leading-relaxed max-w-[90%] font-medium italic">
            {brand.slogan}
          </p>
          
          <div className="flex gap-[18px] mt-4 pt-[15px] border-t border-[#E8E0D2]">
            <div className="flex flex-col">
              <b className="font-serif font-semibold text-[19px] leading-none mb-1">{products.length || 0}</b>
              <small className="text-[10.5px] text-[#867C6E] uppercase tracking-[0.6px] font-semibold">PRODUCTS</small>
            </div>
            <div className="flex flex-col">
              <b className="font-serif font-semibold text-[19px] leading-none mb-1">{uniqueCategories.length || 0}</b>
              <small className="text-[10.5px] text-[#867C6E] uppercase tracking-[0.6px] font-semibold">COLLECTIONS</small>
            </div>
            <div className="flex flex-col">
              <b className="font-serif font-semibold text-[19px] leading-none mb-1 text-[#8A2E3D]">VARIES</b>
              <small className="text-[10.5px] text-[#867C6E] uppercase tracking-[0.6px] font-semibold">PER COLLECTION</small>
            </div>
          </div>
        </section>

        {/* ===== Search ===== */}
        <div className="px-4 pt-1 pb-3 sticky top-[57px] z-30 bg-gradient-to-b from-[#F7F3EC] from-70% to-transparent">
          <div className="flex items-center gap-2.5 bg-white border border-[#DDD3C2] rounded-[13px] px-[13px] py-[11px] shadow-[0_1px_2px_rgba(50,40,30,0.04),0_8px_24px_rgba(50,40,30,0.06)] focus-within:border-[#8A2E3D] focus-within:shadow-[0_0_0_3px_#F3E3E2] transition-all">
            <Search size={18} className="text-[#867C6E]" />
            <input type="text" placeholder={
              vertical === "Furniture" ? "Search Sofa, Oak, Leather, Table..." :
              vertical === "Lighting" ? "Search Chandelier, Pendant, Brass..." :
              vertical === "Wallpaper" ? "Search Botanical, Mural, Texture..." :
              "Search Atlas, velvet, linen, silk..."
            } className="flex-1 bg-transparent border-none outline-none text-[14.5px] text-[#23201C] font-medium placeholder:text-[#867C6E]" />
          </div>
        </div>

        {/* ===== Chips ===== */}
        <div className="flex gap-2 overflow-x-auto px-4 pt-0.5 pb-3.5 snap-x custom-scrollbar">
          <button 
            onClick={() => setActiveCategory("All")}
            className={`snap-start whitespace-nowrap px-3.5 py-2 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 transition-all flex-none
              ${activeCategory === "All" ? "border border-[#23201C] bg-[#23201C] text-white" : "border border-[#DDD3C2] bg-white text-[#4A443C]"}`}
          >
            All products <span className={`text-[10.5px] font-bold px-1.5 py-[1px] rounded-[10px] min-w-[18px] text-center ${activeCategory === "All" ? "bg-white/20 text-white" : "bg-[#F1EADD] text-[#867C6E]"}`}>{products.length}</span>
          </button>
          
          {uniqueCategories.map((cat, idx) => {
            const count = products.filter(p => (p.category || "General") === cat).length;
            const isActive = activeCategory === String(cat);
            return (
              <button 
                key={idx}
                onClick={() => setActiveCategory(String(cat))}
                className={`snap-start whitespace-nowrap px-3.5 py-2 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 transition-all flex-none
                  ${isActive ? "border border-[#23201C] bg-[#23201C] text-white" : "border border-[#DDD3C2] bg-white text-[#4A443C]"}`}
              >
                {String(cat)} <span className={`text-[10.5px] font-bold px-1.5 py-[1px] rounded-[10px] min-w-[18px] text-center ${isActive ? "bg-white/20 text-white" : "bg-[#F1EADD] text-[#867C6E]"}`}>{count}</span>
              </button>
            )
          })}
        </div>

        {/* ===== Toolbar ===== */}
        <div className="flex items-center justify-between px-[18px] pb-3 gap-2.5">
          <div className="text-[12px] text-[#867C6E] font-semibold">
            <b className="text-[#23201C] font-mono">{filteredProducts.length}</b> products shown
          </div>
          <button className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#4A443C] border border-[#DDD3C2] bg-white px-[11px] py-[7px] rounded-[10px] active:scale-95 transition-transform">
            <SlidersHorizontal size={14} /> Featured
          </button>
        </div>

        {/* ===== Grid ===== */}
        <div className="grid grid-cols-2 gap-[11px] px-4 pb-5">
          {filteredProducts.length === 0 ? (
            <div className="col-span-2 text-center py-10 text-[#867C6E] text-sm">
              No products found in this category.
            </div>
          ) : (
            filteredProducts.map((p, idx) => {
              // We use the original product index for cart mapping so filtering doesn't break cart keys
              const originalIndex = products.findIndex(orig => orig === p);
              const qty = cart[originalIndex] || 0;

              return (
                <div key={idx} className={`bg-white border ${qty > 0 ? 'border-[#8A2E3D] shadow-[0_0_0_1px_#8A2E3D,0_10px_24px_rgba(138,46,61,0.12)]' : 'border-[#E8E0D2] shadow-[0_1px_2px_rgba(50,40,30,0.02)]'} rounded-[16px] p-[13px] flex flex-col h-full relative overflow-hidden transition-all duration-200`}>
                  <div className="flex items-center justify-between gap-1.5 mb-[9px]">
                    <span className={`text-[9.5px] font-bold tracking-[0.4px] uppercase px-[7px] py-[3px] rounded-[6px] whitespace-nowrap overflow-hidden text-ellipsis max-w-[108px]
                      ${qty > 0 ? 'bg-[#F3E3E2] text-[#8A2E3D]' : 'bg-[#E6ECE5] text-[#34433A]'}`}>
                      {p.category || "General"}
                    </span>
                    {qty > 0 && (
                      <div className="w-5 h-5 rounded-full bg-[#8A2E3D] flex items-center justify-center">
                        <CheckCircle2 size={12} className="text-white" />
                      </div>
                    )}
                  </div>
                  <h3 className="font-serif font-semibold text-[18px] leading-[1.08] m-0 mb-[3px] tracking-[-0.2px] break-words">
                    {p.title || "Unnamed Product"}
                  </h3>
                  <p className="text-[11px] text-[#4A443C] leading-[1.35] font-medium m-0 mb-0.5 line-clamp-2 min-h-[30px]">
                    {p.category || "Standard Collection"}
                  </p>
                  
                  {/* --- DYNAMIC ATTRIBUTES BADGES --- */}
                  {p.attributes && Object.keys(p.attributes).length > 0 && (
                    <div className="flex flex-wrap items-center gap-[6px] my-3 text-[9.5px] font-semibold">
                      {Object.entries(p.attributes).map(([key, val], i) => (
                        <span key={i} className="flex items-center gap-1 bg-[#F1EADD] text-[#4A443C] px-2 py-1 rounded-[6px] border border-[#DDD3C2]/50 whitespace-nowrap overflow-hidden text-ellipsis max-w-full">
                          <span className="text-[#867C6E] uppercase tracking-[0.8px] text-[8px] flex-none">{key}:</span> 
                          <span className="text-[#23201C] truncate">{String(val)}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto flex items-baseline gap-1 pt-2">
                    <span className="font-mono font-medium text-[19px] text-[#23201C] tracking-[-0.5px]">₹{p.price || "0"}</span>
                    <span className="text-[10.5px] text-[#867C6E] font-semibold">/unit</span>
                  </div>
                  
                  <div className="mt-[11px]">
                    {qty === 0 ? (
                      <button 
                        onClick={() => handleAddToCart(originalIndex)}
                        className="w-full h-[38px] rounded-[10px] bg-[#23201C] text-white text-[13px] font-bold flex items-center justify-center gap-[7px] active:scale-95 transition-transform"
                      >
                        + Add
                      </button>
                    ) : (
                      <div className="w-full h-[38px] rounded-[10px] bg-[#8A2E3D] text-white flex items-center justify-between px-1.5 animate-in fade-in zoom-in duration-200">
                        <button onClick={() => handleRemoveFromCart(originalIndex)} className="w-[30px] h-[30px] rounded-[8px] bg-white/20 flex items-center justify-center active:scale-90 transition-all">-</button>
                        <span className="font-mono text-[15px] font-medium">{qty}</span>
                        <button onClick={() => handleAddToCart(originalIndex)} className="w-[30px] h-[30px] rounded-[8px] bg-white/20 flex items-center justify-center active:scale-90 transition-all">+</button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* ===== Floating Quote Ribbon ===== */}
      <div className={`fixed left-0 right-0 bottom-0 z-50 p-4 transition-transform duration-300 ease-out ${totalCartItems > 0 ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="max-w-[480px] mx-auto bg-[#23201C] text-white rounded-2xl p-3 flex items-center gap-3 shadow-[0_12px_34px_rgba(35,32,28,0.34)]">
          <div className="w-[42px] h-[42px] rounded-xl bg-white/10 flex items-center justify-center relative flex-none">
            <ShoppingCart size={20} className="text-white" />
            <div className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1.5 rounded-full bg-[#8A2E3D] text-white text-[11px] font-extrabold flex items-center justify-center border-2 border-[#23201C]">
              {totalCartItems}
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <small className="text-[10.5px] text-white/60 uppercase tracking-[0.7px] font-semibold block">QUOTE CART</small>
            <b className="font-mono font-medium text-[19px] tracking-[-0.5px] block leading-[1.15]">{totalCartItems} Item{totalCartItems !== 1 && 's'} Added</b>
          </div>
          <button className="bg-white text-[#23201C] font-bold text-[13.5px] px-4 py-2.5 rounded-xl flex items-center gap-2 active:scale-95 transition-transform flex-none">
            View Quote
          </button>
        </div>
      </div>

    </main>
  );
}
