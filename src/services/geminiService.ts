import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, Customer } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function analyzeBusinessData(transactions: Transaction[], customers: Customer[]) {
  const prompt = `
    Analyze the following business data for a clothing factory:
    
    Customers: ${JSON.stringify(customers.map(c => ({ name: c.name, balance: c.balance, currency: c.currency, type: c.type })))}
    Recent Transactions: ${JSON.stringify(transactions.slice(0, 50).map(t => ({ amount: t.amount, type: t.type, currency: t.currency, date: t.date })))}
    
    Please provide:
    1. A summary of overall financial health.
    2. Identification of top 3 customers by volume.
    3. Identification of customers with overdue or high debt.
    4. Sales predictions or suggestions for improvement.
    5. Any anomalies detected.
    
    Return the analysis in Arabic.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("AI Analysis Error:", error);
    return "حدث خطأ أثناء تحليل البيانات بالذكاء الاصطناعي.";
  }
}

export async function getQuickInsights(transactions: Transaction[]) {
  const prompt = `
    Based on these recent transactions: ${JSON.stringify(transactions.slice(0, 20))}
    Give me 3 short, actionable business insights in Arabic.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("AI Insights Error:", error);
    return "";
  }
}
