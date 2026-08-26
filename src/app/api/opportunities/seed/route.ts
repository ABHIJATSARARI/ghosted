import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

export async function POST() {
  try {
    const batch = db.batch();
    
    // MAGIC FIX: Delete all existing opportunities so they don't pile up!
    const existing = await db.collection('opportunities').get();
    existing.docs.forEach(doc => {
      batch.delete(doc.ref);
    });
    
    // Seed fresh data
    const opp1 = db.collection('opportunities').doc();
    batch.set(opp1, { name: "Stark Industries", value: 120000, daysSilent: 14, previousFollowUps: 1, lastMessageContext: "They said it was too expensive right now.", state: "Ghosted", createdAt: new Date().toISOString() });

    const opp2 = db.collection('opportunities').doc();
    batch.set(opp2, { name: "Wayne Ent", value: 30000, daysSilent: 2, previousFollowUps: 0, lastMessageContext: "Sent over the proposal.", state: "Ghosted", createdAt: new Date().toISOString() });

    const opp3 = db.collection('opportunities').doc();
    batch.set(opp3, { name: "LexCorp", value: 85000, daysSilent: 22, previousFollowUps: 3, lastMessageContext: "Ghosted after technical review.", state: "Ghosted", createdAt: new Date().toISOString() });

    await batch.commit();
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
