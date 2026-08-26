import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

export async function POST() {
  try {
    const batch = db.batch();
    const snapshot = await db.collection('opportunities').get();
    
    snapshot.docs.forEach(doc => {
      const data = doc.data();
      const newDaysSilent = (data.daysSilent || 0) + 5;
      
      let newState = data.state;
      // If it was waiting, and now it has passed the 4-day policy limit, wake it up!
      if (data.state === 'Waiting' && newDaysSilent >= 4) {
        newState = 'Ghosted';
      }

      batch.update(doc.ref, { 
        daysSilent: newDaysSilent,
        state: newState 
      });
    });

    await batch.commit();
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
