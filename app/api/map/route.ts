import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { headers, rows } = await req.json();
    // Advanced Local Heuristic Algorithm (No AI API Costs)
    const detectVertical = (headers: string[], rows: any[][]) => {
      const text = JSON.stringify(headers) + " " + JSON.stringify(rows);
      const lower = text.toLowerCase();
      
      // Look for strong keyword signals
      if (lower.match(/sofa|wood|dining|chair|table|cabinet|bed|seating/i)) return "Furniture";
      if (lower.match(/chandelier|lamp|wattage|lighting|pendant|sconce|bulb|led/i)) return "Lighting";
      if (lower.match(/wallpaper|roll|mural|wallcovering|pattern|texture/i)) return "Wallpaper";
      return "Textile"; // Default fallback
    };

    const vertical = detectVertical(headers, rows);

    // Heuristic Column Mapping
    const findColumn = (patterns: RegExp[]) => {
      for (const pattern of patterns) {
        const match = headers.find((h: string) => String(h).match(pattern));
        if (match) return match;
      }
      return null;
    };

    const mapping = {
      title: findColumn([/name/i, /title/i, /collection/i, /fabric/i, /fixture/i, /piece/i, /design/i, /item/i, /product/i]) || headers[0] || null,
      price: findColumn([/price/i, /cost/i, /rrp/i, /rate/i, /selling/i, /mrp/i, /dp/i]) || headers[1] || null,
      category: findColumn([/category/i, /type/i, /desc/i, /usage/i, /room/i, /style/i, /collection/i]) || headers[2] || null,
    };

    console.log("Executed Local Heuristic Algorithm. Mapped:", mapping);

    return NextResponse.json({ mapping, vertical, note: "Used local heuristic algorithm" });
  } catch (error: any) {
    console.error("Server Error:", error);
    
    // FINAL FALLBACK
    const { headers = [], rows = [] } = await req.json().catch(() => ({}));
    const vertical = headers.length ? "Textile" : "Unknown";
    return NextResponse.json({ 
      mapping: { title: headers[0], price: headers[1], category: headers[2] }, 
      vertical,
      note: "Used final fallback" 
    });
  }
}
