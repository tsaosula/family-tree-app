import { GoogleGenAI } from "@google/genai";
import { FamilyMember } from "../types";

const apiKey = process.env.API_KEY || '';

// Initialize client safely
const getClient = () => {
  if (!apiKey) {
    console.error("API Key is missing!");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateBiography = async (member: FamilyMember, extraNotes: string): Promise<string> => {
  const client = getClient();
  if (!client) return "請先設定 API Key 以使用 AI 功能。";

  const prompt = `
    你是一位專業的家族歷史學家。請根據以下資料，為這位家族成員撰寫一段感人、流暢且專業的傳記（約 200 字）。
    使用繁體中文。

    姓名: ${member.name}
    性別: ${member.gender}
    出生: ${member.birthDate || '未知'}
    職業: ${member.occupation || '未知'}
    居住地: ${member.location || '未知'}
    
    額外筆記/趣事:
    ${extraNotes}

    請將重點放在其生平貢獻與個人特質，語氣溫暖莊重。
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "無法生成傳記。";
  } catch (error) {
    console.error("Biography generation failed:", error);
    return "生成傳記時發生錯誤，請稍後再試。";
  }
};

export const analyzePhoto = async (base64Image: string): Promise<string> => {
  const client = getClient();
  if (!client) return "";

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg', // Assuming jpeg for simplicity in this demo, or detect via util
              data: base64Image
            }
          },
          {
            text: "這是一張老照片。請描述照片中的場景、年代感、人物穿著，以及可能發生的故事。請用繁體中文回答，簡短約 100 字。"
          }
        ]
      }
    });
    return response.text || "";
  } catch (error) {
    console.error("Photo analysis failed:", error);
    return "無法分析照片。";
  }
};

export const createFamilyChatSession = (csvContext: string) => {
  const client = getClient();
  if (!client) return null;

  return client.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: `
        你是一位精通這份家族族譜的「家族史官」。
        你的任務是回答關於這個家族的任何問題。
        
        以下是完整的家族資料 (CSV 格式):
        ${csvContext}
        
        回答規則:
        1. 使用繁體中文。
        2. 根據 CSV 資料進行推理（例如計算子女人數、尋找共同祖先、解釋世代關係）。
        3. 如果資料中沒有答案，請誠實回答「族譜中未記載」。
        4. 語氣親切、尊師重道。
      `,
    }
  });
};