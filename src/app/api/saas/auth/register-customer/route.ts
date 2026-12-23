import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    {
      error:
        'Public customer registration has been removed from this platform.',
    },
    { status: 403 }
  );
}
