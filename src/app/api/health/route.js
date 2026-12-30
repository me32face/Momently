import { NextResponse } from 'next/server';

export function GET() {
  return NextResponse.json({
    ok: true,
    service: 'momently',
    timestamp: new Date().toISOString(),
  });
}
