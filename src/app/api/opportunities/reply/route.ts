import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

export async function POST(req: Request) {
  try {
    const { id } = await req.json();
    await db.collection('opportunities').doc(id).update({ 
      state: 'Recovered',
      agentLog: {
        policyCheck: "PASS",
        recoveryPriorityScore: 100,
        action: "REPLY_RECEIVED",
        reasoning: "Client replied to our automated follow-up. Opportunity successfully recovered and ready for human handoff.",
        draftedMessage: "N/A - Client has engaged."
      }
    });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
