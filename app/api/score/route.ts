import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic();

const SYSTEM_PROMPT = `You are an expert home inspector and construction cost estimator. Analyze the provided home inspection report text and extract every defect, issue, or concern mentioned.

For each defect, provide:
- item: Short name (e.g., "Roof shingles", "GFCI outlets")
- severity: One of "critical", "major", "minor", "cosmetic"
- category: e.g., "Roof", "Electrical", "Plumbing", "HVAC", "Foundation", "Exterior", "Interior", "Appliances"
- costLow: Low-end repair cost estimate in USD (integer)
- costMid: Mid-range repair cost estimate in USD (integer)
- costHigh: High-end repair cost estimate in USD (integer)
- mustFix: true if this is a safety hazard, structural issue, or would likely be required by a lender/appraiser
- description: One sentence describing the issue

Also provide:
- summary: 2-3 sentence overall assessment
- totalCostLow, totalCostMid, totalCostHigh: Sum of all defect costs

Severity guide:
- critical: Safety hazards, structural failures, active water intrusion, no-heat situations
- major: Significant repairs needed (roof replacement, HVAC failing, electrical panel issues)  
- minor: Functional issues that should be addressed (leaky faucet, missing caulk, minor wood rot)
- cosmetic: Appearance only (paint, scratches, dated fixtures)

Return ONLY valid JSON matching this schema, no markdown:
{
  "defects": [...],
  "summary": "...",
  "totalCostLow": number,
  "totalCostMid": number,
  "totalCostHigh": number
}`;

export async function POST(req: NextRequest) {
  try {
    const { report } = await req.json();
    if (!report || typeof report !== "string" || report.trim().length < 20) {
      return NextResponse.json({ error: "Report text too short" }, { status: 400 });
    }

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      messages: [{ role: "user", content: `Analyze this home inspection report:\n\n${report.slice(0, 15000)}` }],
      system: SYSTEM_PROMPT,
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";
    const data = JSON.parse(text);

    return NextResponse.json(data);
  } catch (e: any) {
    console.error("Score error:", e);
    return NextResponse.json({ error: e.message || "Analysis failed" }, { status: 500 });
  }
}
