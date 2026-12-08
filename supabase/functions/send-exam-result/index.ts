// Supabase Edge Function: send-exam-result
// Deploy with: supabase functions deploy send-exam-result
// Required Secret: RESEND_API_KEY (and optional FROM_EMAIL)

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const resendKey = Deno.env.get('RESEND_API_KEY');
    if (!resendKey) {
      return new Response(
        JSON.stringify({ sent: false, error: 'RESEND_API_KEY is not configured' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();
    const {
      to,
      studentName,
      examTitle,
      netScore,
      maxScore,
      pct,
      correct,
      wrong,
      penalty,
      skipped,
      elapsedTime,
    } = body;

    if (!to) {
      return new Response(
        JSON.stringify({ sent: false, error: 'Recipient email is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const fromEmail = Deno.env.get('FROM_EMAIL') || 'Career Pathshala <onboarding@resend.dev>';
    const html = `
      <div style="font-family: sans-serif; max-width: 560px; margin: auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
        <div style="background: #065f46; color: #ffffff; padding: 20px;">
          <h2 style="margin: 0;">Career Pathshala — পরীক্ষার ফলাফল</h2>
          <p style="margin: 6px 0 0; opacity: 0.9;">${examTitle}</p>
        </div>
        <div style="padding: 20px; color: #0f172a;">
          <p>আসসালামু আলাইকুম <strong>${studentName}</strong>,</p>
          <p>আপনার পরীক্ষার বিস্তারিত ফলাফল নিচে দেওয়া হলো:</p>
          <table style="width: 100%; border-collapse: collapse; margin-top: 12px;">
            <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">চূড়ান্ত প্রাপ্ত নম্বর</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;"><strong>${netScore} / ${maxScore} (${pct}%)</strong></td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">সঠিক উত্তর</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${correct}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">ভুল উত্তর</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${wrong} (নেগেটিভ কাটা: -${penalty})</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">উত্তর করেননি</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${skipped}</td></tr>
            <tr><td style="padding: 8px;">ব্যয়িত সময়</td><td style="padding: 8px;">${elapsedTime}</td></tr>
          </table>
        </div>
      </div>
    `;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [to],
        subject: `Career Pathshala ফলাফল: ${examTitle}`,
        html,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return new Response(
        JSON.stringify({ sent: false, error: errText }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(JSON.stringify({ sent: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ sent: false, error: String(err) }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
