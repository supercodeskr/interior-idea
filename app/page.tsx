"use client";

import React, { useState, useRef, useEffect } from "react";
import { UploadCloud, CheckCircle2, FileSpreadsheet, Settings, ArrowRight, Sparkles, Cpu } from "lucide-react";
import * as XLSX from "xlsx";
import { useRouter } from "next/navigation";

export default function Home() {
  const [isUploaded, setIsUploaded] = useState(false);
  const [isMapping, setIsMapping] = useState(false);
  const [fileName, setFileName] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isDoorsOpen, setIsDoorsOpen] = useState(false);
  
  // Real Data State
  const [tableHeaders, setTableHeaders] = useState<string[]>([]);
  const [tableRows, setTableRows] = useState<any[][]>([]);
  
  // Mapper States
  const [mappedName, setMappedName] = useState("Select Field...");
  const [mappedPrice, setMappedPrice] = useState("Select Field...");
  const [mappedCategory, setMappedCategory] = useState("Select Field...");
  const [detectedVertical, setDetectedVertical] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    // Start animation sequence on mount (handle rotates, then doors open)
    const timer = setTimeout(() => {
      setIsDoorsOpen(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleGenerate = () => {
    // We map the raw rows into the required schema and capture extra attributes
    const titleIndex = tableHeaders.indexOf(mappedName);
    const priceIndex = tableHeaders.indexOf(mappedPrice);
    const catIndex = tableHeaders.indexOf(mappedCategory);

    const products = tableRows.map(row => {
      const attributes: Record<string, any> = {};
      
      // Capture all unmapped columns as attributes
      tableHeaders.forEach((header, idx) => {
        if (idx !== titleIndex && idx !== priceIndex && idx !== catIndex && header !== "S.NO" && header !== "Extracted Category") {
          if (row[idx] !== undefined && row[idx] !== null && row[idx] !== "") {
            attributes[header] = row[idx];
          }
        }
      });

      return {
        title: titleIndex >= 0 ? row[titleIndex] : "Unknown Product",
        price: priceIndex >= 0 ? row[priceIndex] : 0,
        category: catIndex >= 0 ? row[catIndex] : "General",
        attributes
      };
    });

    sessionStorage.setItem("haksfurn_catalog_data", JSON.stringify(products));
    sessionStorage.setItem("haksfurn_vertical", detectedVertical || "Textile");
    router.push("/catalog");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setErrorMessage("");
    const reader = new FileReader();

    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result as string;
        const workbook = XLSX.read(bstr, { type: "binary" });
        const worksheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[worksheetName];
        
        const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
        
        let headerRowIndex = -1;
        let headers: string[] = [];
        
        for (let i = 0; i < data.length; i++) {
          const row = data[i] as any[];
          const stringCells = row.filter(cell => typeof cell === 'string' && cell.trim() !== "");
          if (stringCells.length >= 3) {
            headerRowIndex = i;
            headers = row.map((c, idx) => c ? String(c).trim() : `Column_${idx}`);
            break;
          }
        }

        if (headerRowIndex === -1) {
          throw new Error("Could not detect valid table headers in the Excel file.");
        }

        headers.push("Extracted Category");

        const parsedRows = [];
        let currentInlineCategory = "General";

        for (let i = headerRowIndex + 1; i < data.length; i++) {
          const row = data[i] as any[];
          const nonEmpty = row.filter(cell => cell !== null && cell !== undefined && cell !== "");
          
          if (nonEmpty.length === 0) continue;

          if (nonEmpty.length === 1 && typeof nonEmpty[0] === 'string') {
             currentInlineCategory = nonEmpty[0];
             continue;
          }

          if (nonEmpty.length >= 2) {
             const paddedRow = [];
             for(let j=0; j < headers.length - 1; j++) {
               paddedRow.push(row[j] || "");
             }
             paddedRow.push(currentInlineCategory);
             parsedRows.push(paddedRow);
          }
        }

        setTableHeaders(headers);
        setTableRows(parsedRows);
        setIsUploaded(true);
        setIsMapping(true);

        const sampleRows = parsedRows.slice(0, 5);
        const response = await fetch("/api/map", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ headers: headers, rows: sampleRows }),
        });

        if (!response.ok) {
          throw new Error("Failed to fetch from AI");
        }

        const json = await response.json();

        if (json.mapping) {
          setMappedName(json.mapping.title || "Not Found");
          setDetectedVertical(json.vertical || "Textile");
          setTimeout(() => {
            setMappedPrice(json.mapping.price || "Not Found");
            setTimeout(() => {
              setMappedCategory(json.mapping.category || "Not Found");
              setIsMapping(false);
            }, 600);
          }, 600);
        }
      } catch (err: any) {
        console.error(err);
        setErrorMessage(err.message || "An error occurred during mapping.");
        setIsMapping(false);
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <>
      {/* --- LUXURY DOOR ANIMATION --- */}
      <div className={`curtain-container ${isDoorsOpen ? "doors-open" : ""}`}>
        <div className="door-panel door-left"></div>
        <div className="door-panel door-right"></div>
        
        {/* The Golden Rotating Handle */}
        <div className="door-handle-container">
          <div className="door-handle"></div>
        </div>
      </div>

      <main className="min-h-screen bg-[#f4efe8] flex flex-col items-center p-6 md:p-12 relative overflow-hidden">
        
        <div className="max-w-7xl w-full mx-auto relative z-10 content-fade-in pt-10">
          
          <header className="mb-12 text-center md:text-left flex flex-col items-center md:items-start">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-[#582128] text-[#f4efe8] flex items-center justify-center font-serif text-2xl shadow-md">
                H
              </div>
              <div className="flex flex-col items-start">
                <span className="font-serif font-bold text-[#222222] text-xl leading-tight">HaksFurn</span>
                <span className="text-xs text-[#582128] font-bold tracking-widest uppercase">Collection 2026</span>
              </div>
            </div>

            <h1 className="text-4xl md:text-5xl font-serif text-[#582128] mb-3">
              Designers Resource <span className="italic text-[#222222]">Ingestion Engine</span>
            </h1>
            <p className="text-[#222222]/70 text-lg font-sans font-light max-w-2xl">
              Upload any chaotic Excel catalog. Our proprietary AI dynamically maps your headers and normalizes the data instantly.
            </p>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            
            <section className="flex flex-col gap-4">
              <h2 className="text-lg font-serif tracking-wide text-[#222222] flex items-center gap-2 px-1">
                <FileSpreadsheet className="text-[#582128]" size={20} />
                Raw Data Input
              </h2>

              {!isUploaded ? (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="group relative h-[500px] w-full rounded-2xl bg-white border border-[#582128]/20 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 hover:border-[#582128]/40 shadow-sm hover:shadow-md overflow-hidden"
                >
                  <input 
                    type="file" 
                    accept=".xlsx, .csv" 
                    className="hidden" 
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                  />
                  
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-20 h-20 rounded-xl bg-[#582128] border border-[#582128] flex items-center justify-center mb-6 shadow-md group-hover:scale-105 transition-transform duration-300">
                      <UploadCloud size={40} className="text-[#f4efe8]" />
                    </div>
                    <h3 className="text-2xl font-serif text-[#222222] mb-2">Upload Excel Catalog</h3>
                    <p className="text-[#222222]/60 font-sans text-sm font-light">Drag and drop or click to browse real files</p>
                  </div>
                </div>
              ) : (
                <div className="h-[500px] w-full rounded-2xl bg-white border border-[#582128]/20 flex flex-col overflow-hidden shadow-sm">
                  <div className="flex items-center justify-between p-6 border-b border-[#f4efe8] bg-white">
                    <div className="flex flex-col">
                      <span className="text-xs text-[#222222]/50 font-sans font-bold tracking-wider mb-1">FILE DETECTED</span>
                      <h3 className="font-serif text-[#222222] text-lg">{fileName}</h3>
                    </div>
                    <span className="text-xs font-sans font-bold px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full text-emerald-700 flex items-center gap-1.5 shadow-sm">
                      <CheckCircle2 size={14} /> Parsed
                    </span>
                  </div>
                  
                  <div className="flex-1 overflow-auto custom-scrollbar p-2 bg-[#faf9f6]">
                    <table className="w-full text-sm text-left border-collapse font-sans">
                      <thead className="text-xs text-[#222222]/60 uppercase bg-white sticky top-0 z-10">
                        <tr>
                          <th className="py-4 px-4 font-semibold tracking-wider border-b border-[#222222]/10">#</th>
                          {tableHeaders.map((h, i) => (
                            <th key={i} className="py-4 px-4 font-semibold tracking-wider border-b border-[#222222]/10">{String(h)}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="text-[#222222]">
                        {tableRows.map((row, i) => (
                          <tr key={i} className="border-b border-[#222222]/5 hover:bg-[#582128]/5 transition-colors group">
                            <td className="py-4 px-4 text-[#222222]/40">{i + 1}</td>
                            {tableHeaders.map((_, colIdx) => (
                              <td key={colIdx} className={`py-4 px-4 ${colIdx === 0 ? "font-serif text-[#582128] font-bold" : "font-light"}`}>
                                {row[colIdx] !== undefined ? String(row[colIdx]) : "-"}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>

            <section className="flex flex-col gap-4">
              <h2 className="text-lg font-serif tracking-wide text-[#222222] flex items-center gap-2 px-1">
                <Cpu className="text-[#582128]" size={20} />
                HaksCart Neural Engine
              </h2>

              <div className="h-[500px] w-full rounded-2xl bg-white border border-[#582128]/20 p-8 flex flex-col relative shadow-sm">
                
                <div className="absolute top-6 right-6 h-8">
                  {isMapping && (
                    <div className="flex items-center gap-2 text-white text-xs font-sans font-bold tracking-wide animate-pulse bg-[#582128] px-4 py-2 rounded-full shadow-sm">
                      <Sparkles size={14} className="animate-spin" />
                      EXTRACTING SCHEMA...
                    </div>
                  )}
                  {errorMessage && (
                    <div className="flex items-center gap-2 text-red-600 bg-red-50 text-xs font-sans font-bold tracking-wide border border-red-200 px-4 py-2 rounded-full shadow-sm">
                      API ERROR
                    </div>
                  )}
                </div>

                {errorMessage && (
                  <div className="mt-8 p-4 bg-red-50 text-red-700 rounded-lg text-sm border border-red-200 font-sans">
                    <p className="font-bold mb-1">Mapping Failed</p>
                    <p>{errorMessage}</p>
                  </div>
                )}

                {/* Detected Vertical Display */}
                {detectedVertical && !isMapping && !errorMessage && (
                  <div className="mt-8 p-4 bg-[#f4efe8] border border-[#582128]/20 rounded-xl flex items-center justify-between shadow-sm animate-fade-in">
                    <span className="text-xs font-bold text-[#222222]/50 uppercase tracking-widest">INDUSTRY DETECTED:</span>
                    <span className="font-serif font-bold text-lg text-[#582128]">{detectedVertical}</span>
                  </div>
                )}

                <div className="space-y-6 mt-8 flex-1 font-sans">
                  {/* Field 1: Name */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-[#222222]/50 uppercase tracking-widest pl-1">Target: Product Name</label>
                    <div className={`rounded-xl p-4 flex justify-between items-center transition-all duration-700 border ${mappedName !== "Select Field..." ? "bg-[#f4efe8] border-[#582128]/30 text-[#582128]" : "bg-white border-[#222222]/10 text-[#222222]/40"}`}>
                      <span className="font-semibold text-base">{mappedName}</span>
                      <ArrowRight size={18} className={`transition-opacity duration-500 ${mappedName !== "Select Field..." ? "text-[#582128] opacity-100" : "opacity-0"}`} />
                    </div>
                  </div>

                  {/* Field 2: Price */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-[#222222]/50 uppercase tracking-widest pl-1">Target: Unit Price</label>
                    <div className={`rounded-xl p-4 flex justify-between items-center transition-all duration-700 border ${mappedPrice !== "Select Field..." ? "bg-[#f4efe8] border-[#582128]/30 text-[#582128]" : "bg-white border-[#222222]/10 text-[#222222]/40"}`}>
                      <span className="font-semibold text-base">{mappedPrice}</span>
                      <ArrowRight size={18} className={`transition-opacity duration-500 ${mappedPrice !== "Select Field..." ? "text-[#582128] opacity-100" : "opacity-0"}`} />
                    </div>
                  </div>

                  {/* Field 3: Category */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-[#222222]/50 uppercase tracking-widest pl-1">Target: Category</label>
                    <div className={`rounded-xl p-4 flex justify-between items-center transition-all duration-700 border ${mappedCategory !== "Select Field..." ? "bg-[#f4efe8] border-[#582128]/30 text-[#582128]" : "bg-white border-[#222222]/10 text-[#222222]/40"}`}>
                      <span className="font-semibold text-base">{mappedCategory}</span>
                      <ArrowRight size={18} className={`transition-opacity duration-500 ${mappedCategory !== "Select Field..." ? "text-[#582128] opacity-100" : "opacity-0"}`} />
                    </div>
                  </div>
                </div>

                {/* Action Button - Black button to match client site */}
                <button 
                  onClick={handleGenerate}
                  className={`mt-6 w-full rounded-xl py-4 text-base font-sans font-bold tracking-wide transition-all duration-300 flex justify-center items-center gap-2 shadow-sm
                    ${isUploaded && !isMapping && !errorMessage
                      ? "bg-[#222222] text-[#f4efe8] hover:bg-black hover:shadow-md" 
                      : "bg-[#222222]/10 text-[#222222]/40 cursor-not-allowed border border-[#222222]/10"
                    }`}
                  disabled={!isUploaded || isMapping || !!errorMessage}
                >
                  Generate Mobile Catalog
                  {isUploaded && !isMapping && !errorMessage && <ArrowRight size={18} />}
                </button>
              </div>
            </section>

          </div>
        </div>
      </main>
    </>
  );
}
