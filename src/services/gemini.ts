import { GoogleGenAI, Type } from "@google/genai";
import { RoomAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeRoom(
  base64Image: string,
  dimensions?: { width: number; length: number; height: number }
): Promise<RoomAnalysis> {
  const prompt = `
    이 방 사진을 분석하여 가구 배치를 제안해 주세요.
    제공된 방 치수: ${dimensions ? `${dimensions.width}x${dimensions.length}x${dimensions.height}m` : "제공되지 않음, 사진을 보고 대략적으로 추정해 주세요"}.
    
    이 공간에 잘 어울리는 가구 3~5개를 제안해 주세요. 방의 용도에 따라 붙박이장이나 싱크대 같은 빌트인 옵션도 포함해 주세요.
    각 항목에 대해 다음 정보를 한국어로 제공해 주세요:
    - 이름 (예: '모던 패브릭 소파', '한샘 붙박이장')
    - 카테고리 (sofa, table, bed, cabinet, sink, wardrobe)
    - 한국 시장 기준 예상 판매 가격 (단위: 원)
    - 치수 (가로, 깊이, 높이 단위: cm)
    - 이 공간에 추천하는 이유 (한국어로 상세히)
    
    또한, 전체적인 공간 배치 조언(layoutAdvice)을 한국어로 상세히 제공해 주세요.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image.split(",")[1],
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          roomType: { type: Type.STRING },
          estimatedDimensions: {
            type: Type.OBJECT,
            properties: {
              width: { type: Type.NUMBER },
              length: { type: Type.NUMBER },
            },
          },
          suggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                category: { type: Type.STRING },
                price: { type: Type.NUMBER },
                dimensions: {
                  type: Type.OBJECT,
                  properties: {
                    width: { type: Type.NUMBER },
                    depth: { type: Type.NUMBER },
                    height: { type: Type.NUMBER },
                  },
                },
                description: { type: Type.STRING },
                imageUrl: { type: Type.STRING },
              },
              required: ["name", "category", "price", "dimensions", "description"],
            },
          },
          layoutAdvice: { type: Type.STRING },
        },
        required: ["roomType", "suggestions", "layoutAdvice"],
      },
    },
  });

  return JSON.parse(response.text || "{}") as RoomAnalysis;
}
