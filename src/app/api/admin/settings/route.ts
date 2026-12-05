import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import {
  addPriceOverride,
  deletePriceOverride,
  getPublicSettings,
  saveVillaPricing,
  setWhatsappMessage,
  setWhatsappNumber,
} from '@/lib/site-settings';

/** Admin settings: WhatsApp number and villa pricing. */
export async function GET(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    return NextResponse.json(await getPublicSettings(), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const body = await req.json();

    if (body.type === 'whatsapp') {
      await setWhatsappNumber(String(body.number || ''));
      if (body.message != null) {
        await setWhatsappMessage(String(body.message));
      }
    } else if (body.type === 'whatsapp_message') {
      await setWhatsappMessage(String(body.message || ''));
    } else if (body.type === 'pricing') {
      const weekdays = Array.isArray(body.weekday_prices) ? body.weekday_prices : [];
      await saveVillaPricing(
        String(body.villa_id || ''),
        Number(body.base_price),
        Array.from({ length: 7 }, (_, i) => {
          const value = Number(weekdays[i]);
          return weekdays[i] === '' || weekdays[i] == null || !(value > 0) ? null : value;
        })
      );
    } else if (body.type === 'add_override') {
      await addPriceOverride({
        villa_id: String(body.villa_id || ''),
        start_date: String(body.start_date || ''),
        end_date: String(body.end_date || ''),
        price: Number(body.price),
        label: body.label ? String(body.label) : undefined,
      });
    } else if (body.type === 'delete_override') {
      await deletePriceOverride(String(body.id || ''));
    } else {
      return NextResponse.json({ error: 'Unknown update' }, { status: 400 });
    }

    return NextResponse.json({ success: true, ...(await getPublicSettings()) });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Update failed' }, { status: 400 });
  }
}
