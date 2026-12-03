import { NextRequest, NextResponse } from 'next/server';
import { resolveVillaId } from '@/lib/ical-config';
import { buildVillaIcal, ICAL_HEADERS } from '@/lib/ical-export';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const match = filename.match(/^villa-(\d+)\.ics$/);
  if (!match) {
    return new NextResponse(
      'Invalid calendar file. Use /calendar/villa-1.ics or /calendar/villa-2.ics',
      { status: 404 }
    );
  }

  try {
    const villaId = resolveVillaId(match[1]);
    const ical = await buildVillaIcal(villaId, `Villa ${match[1]}`);
    return new NextResponse(ical, {
      headers: {
        ...ICAL_HEADERS,
        'Content-Disposition': `inline; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error('Error generating calendar:', err);
    return new NextResponse('Error generating calendar', { status: 500 });
  }
}
