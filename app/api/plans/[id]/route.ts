import { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('account_plans')
      .select('*, companies(company_name)')
      .eq('id', id)
      .single();

    if (error) throw error;
    return Response.json({ plan: data });
  } catch {
    return Response.json({ error: 'Plan not found' }, { status: 404 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const supabase = await createClient();
    const { planData } = await request.json();

    const { data, error } = await supabase
      .from('account_plans')
      .update({ plan_data: planData })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return Response.json({ plan: data });
  } catch {
    return Response.json({ error: 'Failed to update plan' }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const supabase = await createClient();
    const { error } = await supabase.from('account_plans').delete().eq('id', id);
    if (error) throw error;
    return Response.json({ success: true });
  } catch {
    return Response.json({ error: 'Failed to delete plan' }, { status: 500 });
  }
}
