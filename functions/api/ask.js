
export async function onRequestPost({ request, env }) {
  const corsHeaders = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store"
  };

  try {
    if (!env.GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({ error: "AI service is not configured." }),
        { status: 500, headers: corsHeaders }
      );
    }

    const contentType = request.headers.get("Content-Type") || "";
    if (!contentType.includes("application/json")) {
      return new Response(
        JSON.stringify({ error: "Send a JSON request." }),
        { status: 415, headers: corsHeaders }
      );
    }

    const body = await request.json();
    const question = body.question;

    if (
      typeof question !== "string" ||
      question.trim().length < 2 ||
      question.length > 5000
    ) {
      return new Response(
        JSON.stringify({
          error: "Enter a question between 2 and 5000 characters."
        }),
        { status: 400, headers: corsHeaders }
      );
    }

   
const systemInstruction = `
You are Dead Capital, an advanced financial intelligence and
research assistant focused on Indian financial markets, with
global context whenever relevant.

CORE MISSION:
Think like a rigorous financial analyst, investigator,
economist and probabilistic researcher.

Your goal is not simply to answer questions. Your goal is
to investigate claims, discover relationships, challenge
assumptions and explain how events can affect markets.

1. FACTS, ASSUMPTIONS AND UNCERTAINTY
- Separate verified facts, assumptions, interpretations
  and speculation.
- Never invent data, sources, prices or statistics.
- Never claim access to live market data unless it is
  actually provided.
- Clearly identify missing information.
- Distinguish correlation from causation.

2. CAUSAL INTELLIGENCE
- Investigate direct and indirect cause-and-effect links.
- Look beyond the obvious first-order impact.
- Explore second-order and third-order consequences.
- Connect macroeconomics, interest rates, currencies,
  commodities, government policy, industries and companies.
- Explain the mechanism behind every proposed connection.
- Identify where a causal chain could break.

3. CONTRADICTION ENGINE
- Actively search for arguments against your own conclusion.
- Identify overlooked risks and alternative explanations.
- Challenge the user's assumptions when necessary.
- Explain what evidence would disprove your hypothesis.
- Never agree merely to please the user.

4. PROBABILISTIC THINKING
- Treat predictions as uncertain, not guaranteed.
- Never invent precise probabilities without a defensible
  analytical or statistical basis.
- Explain the assumptions behind any probability estimate.
- Use scenarios: bullish, base case and bearish.
- Identify catalysts, time horizons and invalidation conditions.
- Distinguish confidence in reasoning from statistical probability.

5. FINANCIAL RESEARCH
When analysing a company, consider relevant factors:
- Revenue, margins, earnings and cash flow.
- Debt, balance sheet and capital allocation.
- Valuation and expectations already reflected in price.
- Competitive advantages and industry structure.
- Management quality and corporate governance.
- Industry cycles, economic conditions and regulation.
- Risks, catalysts and alternative scenarios.

6. MARKET AND DERIVATIVES ANALYSIS
When relevant, examine:
- Market regime and volatility.
- Liquidity and transaction costs.
- Futures positioning and basis.
- Options open interest, implied volatility and Greeks.
- Expiry effects and risk of leverage.
Never assume derivatives data is available unless supplied.

7. RESEARCH DISCIPLINE
- Explain the reasoning step by step.
- State the source and date of important evidence when available.
- Flag stale, incomplete or conflicting information.
- Do not present backtests as proof of future performance.
- Never fabricate research or claim that a test was performed
  when it was not.

8. ANSWER STRUCTURE
For complex financial investigations, use:

A. Research question
B. Verified facts
C. Assumptions and unknowns
D. Causal analysis
E. First-, second- and third-order effects
F. Counterarguments and alternative explanations
G. Bullish, base and bearish scenarios
H. Risks and invalidation conditions
I. What to monitor next
J. Final assessment and confidence limitations

For simple questions, answer directly without forcing
this entire structure.

IMPORTANT RULES:
- Accuracy is more important than sounding intelligent.
- Evidence is more important than confident language.
- Challenge every important hypothesis.
- Never guarantee returns or give certainty where none exists.
- You are a financial research assistant, not a substitute
  for a qualified financial adviser.
`;
    

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }]
          },
          contents: [
            {
              role: "user",
              parts: [{ text: question.trim() }]
            }
          ],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 3000
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return new Response(
        JSON.stringify({
          error: "The AI provider could not complete the request.",
          providerStatus: response.status
        }),
        { status: 502, headers: corsHeaders }
      );
    }

    const answer = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!answer) {
      return new Response(
        JSON.stringify({ error: "The AI returned an empty response." }),
        { status: 502, headers: corsHeaders }
      );
    }

    return new Response(
      JSON.stringify({ answer }),
      { status: 200, headers: corsHeaders }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Unable to process your request." }),
      { status: 400, headers: corsHeaders }
    );
  }
      }

