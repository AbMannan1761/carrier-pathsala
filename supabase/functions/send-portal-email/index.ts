// Supabase Edge Function: send-portal-email
// Sends Verified Written Exam Portal Link automatically via carrierpathsala@gmail.com SMTP
// Deploy: supabase functions deploy send-portal-email --no-verify-jwt
// Secrets:
//   supabase secrets set GMAIL_USER=carrierpathsala@gmail.com GMAIL_APP_PASSWORD=your_16_char_app_password

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import nodemailer from 'npm:nodemailer@6.9.16';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const gmailUser = Deno.env.get('GMAIL_USER') || 'carrierpathsala@gmail.com';
    const gmailPass = Deno.env.get('GMAIL_APP_PASSWORD');

    if (!gmailPass) {
      return new Response(
        JSON.stringify({ sent: false, error: 'GMAIL_APP_PASSWORD secret is not set' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const {
      type = 'portal-link',
      to,
      studentName,
      trxId,
      portalUrl,
      examTitle,
      obtainedMarks,
      totalMarks,
      teacherComment,
      evaluatedPdfUrl,
    } = await req.json();

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    });

    if (type === 'written-evaluation') {
      if (!to) {
        return new Response(
          JSON.stringify({ sent: false, error: 'Recipient email is required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const pct = totalMarks ? Math.round((Number(obtainedMarks || 0) / Number(totalMarks)) * 100) : 0;
      const evalHtml = `
        <div style="font-family: 'Hind Siliguri', Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #d1fae5; border-radius: 18px; overflow: hidden; background: #ffffff;">
          <div style="background: linear-gradient(135deg, #064e3b, #047857); color: #ffffff; padding: 24px;">
            <h2 style="margin: 0; font-size: 20px;">Career Pathshala — লিখিত পরীক্ষার ফলাফল ও মূল্যায়ন রিপোর্ট ✓</h2>
            <p style="margin: 6px 0 0; opacity: 0.9; font-size: 13px;">${examTitle || 'LGED / HED লিখিত অনলাইন মডেল পরীক্ষা'}</p>
          </div>
          <div style="padding: 24px; color: #0f172a; line-height: 1.65; font-size: 14px;">
            <p>আসসালামু আলাইকুম <strong>${studentName || 'শিক্ষার্থী'}</strong>,</p>
            <p>আপনার লিখিত পরীক্ষার উত্তরপত্র শিক্ষকের মাধ্যমে মূল্যায়ন সম্পন্ন হয়েছে। নিচে আপনার ফলাফল রিপোর্ট দেওয়া হলো:</p>
            <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 14px; padding: 16px; margin: 18px 0; text-align: center;">
              <div style="font-size: 12px; color: #065f46; font-weight: bold;">প্রাপ্ত নম্বর</div>
              <div style="font-size: 32px; font-weight: 800; color: #047857; margin: 4px 0;">${obtainedMarks} / ${totalMarks || 50}</div>
              <div style="font-size: 13px; color: #065f46; font-weight: bold;">শতকরা হার: ${pct}%</div>
            </div>
            ${
              teacherComment
                ? `<div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 12px; padding: 12px 16px; margin: 14px 0; font-size: 13px; color: #78350f;"><strong>শিক্ষকের মন্তব্য:</strong> ${teacherComment}</div>`
                : ''
            }
            ${
              evaluatedPdfUrl
                ? `<div style="text-align: center; margin: 22px 0;">
                    <a href="${evaluatedPdfUrl}" style="display: inline-block; background: #e11d48; color: #ffffff; text-decoration: none; font-weight: bold; padding: 13px 24px; border-radius: 12px; font-size: 14px;">
                      লাল-কলমে মূল্যায়নকৃত উত্তরপত্র (PDF) দেখুন →
                    </a>
                  </div>`
                : ''
            }
            <p style="margin-top: 18px; font-size: 13px; color: #334155;">শুভেচ্ছান্তে,<br/><strong>Career Pathshala (ক্যারিয়ার পাঠশালা)</strong></p>
          </div>
        </div>
      `;

      await transporter.sendMail({
        from: `Career Pathshala <${gmailUser}>`,
        to,
        subject: `Career Pathshala — লিখিত পরীক্ষার ফলাফল (${obtainedMarks}/${totalMarks || 50}) ✓`,
        html: evalHtml,
      });

      return new Response(JSON.stringify({ sent: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!to || !portalUrl) {
      return new Response(
        JSON.stringify({ sent: false, error: 'Recipient email and portalUrl are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const html = `
      <div style="font-family: 'Hind Siliguri', Arial, sans-serif; max-width: 580px; margin: auto; border: 1px solid #d1fae5; border-radius: 18px; overflow: hidden; background: #ffffff;">
        <div style="background: linear-gradient(135deg, #064e3b, #047857); color: #ffffff; padding: 24px;">
          <h2 style="margin: 0; font-size: 20px;">Career Pathshala — লিখিত পরীক্ষা পোর্টাল সক্রিয় হয়েছে ✓</h2>
          <p style="margin: 6px 0 0; opacity: 0.9; font-size: 13px;">LGED / HED লিখিত অনলাইন মডেল পরীক্ষা (সিভিল ইঞ্জিনিয়ারিং)</p>
        </div>
        <div style="padding: 24px; color: #0f172a; line-height: 1.65; font-size: 14px;">
          <p>আসসালামু আলাইকুম <strong>${studentName || 'শিক্ষার্থী'}</strong>,</p>
          <p>আপনার রেজিস্ট্রেশন ও বিকাশ পেমেন্ট (TrxID: <strong>${trxId || 'Verified'}</strong>) সফলভাবে ভেরিফাই করা হয়েছে।</p>
          <p>নিচের বাটনে ক্লিক করে আপনার ব্যক্তিগত <strong>লিখিত পরীক্ষা পোর্টালে (Exam Center)</strong> প্রবেশ করুন:</p>
          <div style="text-align: center; margin: 24px 0;">
            <a href="${portalUrl}" style="display: inline-block; background: #059669; color: #ffffff; text-decoration: none; font-weight: bold; padding: 14px 26px; border-radius: 12px; font-size: 15px;">
              আপনার পরীক্ষা পোর্টালে প্রবেশ করুন →
            </a>
          </div>
          <p style="font-size: 12px; color: #475569; background: #f8fafc; padding: 12px; border-radius: 10px;">
            <strong>সরাসরি লিংক:</strong> <a href="${portalUrl}">${portalUrl}</a><br/>
            <strong>পরীক্ষার সময়:</strong> নির্ধারিত তারিখে সন্ধ্যা ৭:০০ টা – রাত ১২:০০ টা পর্যন্ত প্রশ্নপত্র (PDF) দেখা ও উত্তরপত্র (PDF) আপলোড করা যাবে।
          </p>
          <p style="margin-top: 18px; font-size: 13px; color: #334155;">শুভেচ্ছান্তে,<br/><strong>Career Pathshala (ক্যারিয়ার পাঠশালা)</strong></p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `Career Pathshala <${gmailUser}>`,
      to,
      subject: 'Career Pathshala — আপনার লিখিত পরীক্ষা পোর্টাল সক্রিয় হয়েছে ✓',
      html,
    });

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
