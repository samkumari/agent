import { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: plans, error } = await supabase
      .from('account_plans')
      .select('*, companies(company_name)')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    return Response.json({ plans });
  } catch (err) {
    return Response.json({ error: 'Failed to fetch plans' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { planData, companyName } = await request.json();

    // Upsert company
    const { data: company, error: companyError } = await supabase
      .from('companies')
      .insert({ company_name: companyName, research_data: planData })
      .select()
      .single();

    if (companyError) throw companyError;

    // Create plan
    const { data: plan, error: planError } = await supabase
      .from('account_plans')
      .insert({ company_id: company.id, plan_data: planData })
      .select()
      .single();

    if (planError) throw planError;

    return Response.json({ plan, company });
  } catch (err) {
    return Response.json({ error: 'Failed to save plan' }, { status: 500 });
  }
}
