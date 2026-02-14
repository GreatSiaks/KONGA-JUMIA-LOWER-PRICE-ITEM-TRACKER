
import { GoogleGenAI, Type } from "@google/genai";
import { SearchResult, ProductDeal } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const findBestPrices = async (productName: string): Promise<SearchResult> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Find the current lowest prices and best deals for "${productName}" on Jumia Nigeria (jumia.com.ng) and Konga (konga.com). 
      Provide a summary of the findings and a list of specific products with their exact prices and direct store links. 
      Focus on comparing Jumia and Konga.`,
      config: {
        tools: [{ googleSearch: {} }],
        // We use a structured instruction to help get better parsing, 
        // even though we can't use responseSchema with googleSearch directly in some contexts,
        // we'll parse the text or rely on the grounding metadata.
      },
    });

    const text = response.text || "No results found.";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    // Extract URLs from grounding metadata
    const sources = chunks
      .filter(chunk => chunk.web)
      .map(chunk => ({
        title: chunk.web?.title || "Product Link",
        url: chunk.web?.uri || ""
      }));

    // Simple heuristic to extract "deals" from text if Gemini doesn't return JSON
    // In a real app, we'd prompt for JSON, but with search tools, it's safer to parse text + sources.
    const deals: ProductDeal[] = sources.map((source, index) => {
      const isJumia = source.url.toLowerCase().includes("jumia");
      const isKonga = source.url.toLowerCase().includes("konga");
      
      return {
        id: `deal-${index}`,
        name: source.title,
        price: "Check Site", // Prices fluctuate, grounding gives us the links
        store: isJumia ? 'Jumia' : isKonga ? 'Konga' : 'Other',
        url: source.url
      };
    });

    return {
      deals,
      summary: text,
      sources
    };
  } catch (error) {
    console.error("Error fetching prices:", error);
    throw error;
  }
};
