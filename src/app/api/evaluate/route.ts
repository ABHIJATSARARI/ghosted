import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { db } from '@/lib/firebase-admin';

const ai = new GoogleGenAI({ 
  vertexai: { 
    project: process.env.GOOGLE_CLOUD_PROJECT || 'project-0b803d82-27bc-4462-adc', 
    location: 'us-central1' 
  } 
});

export async function POST(req: Request) {
  try {
    const { opportunity } = await req.json();

    const prompt = `
      You are the 'Ghosted' Pipeline Director.
      Evaluate: Name: ${opportunity.name}, Value: $${opportunity.value}, Days Silent: ${opportunity.daysSilent}, Prev Follow-Ups: ${opportunity.previousFollowUps}, Context: "${opportunity.lastMessageContext}"
      
      POLICIES:
      1. If Prev Follow-Ups >= 3, action MUST be STOP_CONTACTING.
      2. If Days Silent < 4, action MUST be WAIT.
      3. ENTERPRISE SAFETY RULE: If the opportunity value is >= $50,000 and you decide to send a message, your action MUST be REQUIRES_APPROVAL. High-value deals need human verification before auto-sending!

      NEXT-BEST-ACTION:
      Calculate a Recovery Priority Score (0-100). If policies pass, infer friction and draft a professional re-engagement email.
      
      Respond in strict JSON:
      {
        "policyCheck": "PASS | FAIL",
        "recoveryPriorityScore": 92,
        "reasoning": "Explain your choices and if it hit the enterprise safety rule.",
        "action": "WAIT | SEND_ROI | SEND_TECH_DOCS | REQUIRES_APPROVAL | STOP_CONTACTING",
        "draftedMessage": "Drafted email or null"
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });

    const decision = JSON.parse(response.text || '{}');
    
    let newState = "Action Taken";
    if (decision.action === "WAIT") newState = "Waiting";
    if (decision.action === "STOP_CONTACTING") newState = "Abandoned";
    if (decision.action === "REQUIRES_APPROVAL") newState = "Requires Approval";

    await db.collection('opportunities').doc(opportunity.id).update({
      state: newState,
      agentLog: decision,
      updatedAt: new Date().toISOString()
    });

    return NextResponse.json({ success: true, decision });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Agent Failed" }, { status: 500 });
  }
}
