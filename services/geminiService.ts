
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, DefectType, Severity } from "../types";

// Initialize Gemini Client
// IMPORTANT: API Key is injected via process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeApplianceImage = async (base64Image: string): Promise<AnalysisResult> => {
  try {
    const cleanBase64 = base64Image.replace(/^data:image\/[a-z]+;base64,/, "");

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-image-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64,
            },
          },
          {
            text: `You are a forensic Quality Control Inspector specializing in high-end appliance surface analysis. 
            Your primary goal is to identify and precisely box COSMETIC DAMAGE, specifically DENTS and SCRATCHES.

            CRITICAL DETECTION LOGIC FOR STICKERS & MARKERS:
            1. **STRICT MARKER OFFSET RULE**: Human inspectors often place small green, red, or yellow stickers (dots) NEAR a defect, but NOT directly on top of it, so as not to obscure it. 
               - IF YOU SEE A ROUND COLORED STICKER: Look in the 5-10cm radius around that sticker.
               - THE STICKER IS NOT THE DEFECT. The sticker is a POINTER.
               - FIND THE SURFACE DISTORTION: Look for where parallel reflection lines (e.g., ceiling lights, window frames) curve or break near the sticker.
            
            2. **REFLECTION ANALYSIS (THE "BENT LIGHT" METHOD)**:
               - Dents on stainless steel/glossy finishes are best identified by "oil-canning" effects or warped reflections.
               - If the reflection of a straight object in the room looks "pinched" or "stretched" next to a sticker, that is the EXACT BOUNDARY of the dent.
               - BOX ONLY THE DISTORTED AREA. Do not include the sticker in the bounding box if it sits on undamaged surface.

            3. **PRECISION BOUNDING BOXES**:
               - Use [ymin, xmin, ymax, xmax] in 0-1.0 range.
               - Be extremely precise. Avoid "lazy" large boxes. 
               - If a sticker points to a tiny 1-inch dent, the box should be tiny and centered on the surface warp, not the sticker.

            4. **REASONING REQUIREMENT**:
               - In 'inspectorNotes', explain exactly where the defect is relative to the marker (e.g., "Identified a shallow 2cm dent located 1.5 inches to the left of the green QC sticker, indicated by a localized inward curvature of the room light reflections").

            SCORING:
            - Presence of any dent marked by a sticker = Condition Score reduction to at most 75.
            - Multiple marked defects = Condition Score reduction to at most 60.

            Output strictly in JSON format matching the schema.`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "Executive summary of the appliance condition.",
            },
            inspectorNotes: {
              type: Type.STRING,
              description: "Detailed chain-of-thought: Why was this marked? Reference stickers seen and the specific distortion patterns observed.",
            },
            conditionScore: {
              type: Type.INTEGER,
              description: "0-100 score.",
            },
            applianceType: {
              type: Type.STRING,
              description: "Type of appliance detected.",
            },
            defects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: {
                    type: Type.STRING,
                    enum: [
                      DefectType.SCRATCH,
                      DefectType.DENT,
                      DefectType.RUST,
                      DefectType.CRACK,
                      DefectType.DISCOLORATION,
                      DefectType.OTHER,
                    ],
                  },
                  severity: {
                    type: Type.STRING,
                    enum: [Severity.MINOR, Severity.MODERATE, Severity.SEVERE],
                  },
                  location: {
                    type: Type.STRING,
                    description: "Precise location relative to physical features or markers.",
                  },
                  description: {
                    type: Type.STRING,
                    description: "Physical description of the surface anomaly.",
                  },
                  recommendation: {
                    type: Type.STRING,
                    description: "Repair advice.",
                  },
                  boundingBox: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.NUMBER,
                    },
                    description: "Precise box [ymin, xmin, ymax, xmax] (0.0-1.0) around the damage ONLY.",
                  },
                },
                required: ["type", "severity", "location", "description", "recommendation", "boundingBox"],
              },
            },
          },
          required: ["summary", "inspectorNotes", "conditionScore", "applianceType", "defects"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response text received from Gemini");

    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Analysis failed:", error);
    throw error;
  }
};
