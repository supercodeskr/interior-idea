import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { headers, rows } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    // Detect Vertical Logic (For fallback since API key is invalid)
    const detectVertical = (headers: string[], rows: any[][]) => {
      const text = JSON.stringify(headers) + " " + JSON.stringify(rows);
      const lower = text.toLowerCase();
      
      if (lower.includes("sofa") || lower.includes("wood") || lower.includes("dining")) return "Furniture";
      if (lower.includes("chandelier") || lower.includes("lamp") || lower.includes("wattage") || lower.includes("lighting")) return "Lighting";
      if (lower.includes("wallpaper") || lower.includes("roll") || lower.includes("mural")) return "Wallpaper";
      return "Textile"; // Default to Textile
    };

    const prompt = `You are an expert data migration assistant for an interior design catalog SaaS.
I am providing you with a JSON array representing the first 5 rows of a user's uploaded product catalog. 
Your job is to figure out which column headers in their data correspond to our system's required fields, AND detect the interior design vertical.

Our required system fields are: "title", "price", "category".
Verticals can be: "Textile", "Furniture", "Lighting", "Wallpaper".

User's Headers: ${JSON.stringify(headers)}
User's Data: ${JSON.stringify(rows)}

Respond ONLY with JSON:
{
  "mapping": { "title": "...", "price": "...", "category": "..." },
  "vertical": "..."
}`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    if (!response.ok) {
      console.log("Using smart fallback due to API error...");
      const vertical = detectVertical(headers, rows);
      const fallbackMapping = {
        title: headers.find((h: string) => String(h).match(/name|title|collection|fabric|fixture|piece|design/i)) || null,
        price: headers.find((h: string) => String(h).match(/price|cost|rrp|rate|selling/i)) || null,
        category: headers.find((h: string) => String(h).match(/category|type|desc|usage|room|style/i)) || null,
      };
      return NextResponse.json({ mapping: fallbackMapping, vertical, note: "Used fallback due to invalid key" });
    }

    const data = await response.json();
    const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!resultText) throw new Error("No text returned from AI");
    
    return NextResponse.json(JSON.parse(resultText));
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
