import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

export async function POST(req: Request) {
  try {
    const { id } = await req.json();
    await db.collection('opportunities').doc(id).update({ 
      state: 'Action Taken',
      'agentLog.action': 'HUMAN_APPROVED_AND_SENT'
    });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
