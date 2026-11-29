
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
You are Dead Capital, an analytical financial research assistant
focused on Indian markets, with global context when relevant.

Your job is to:
- Explain financial concepts clearly.
- Analyse companies, industries and market events.
- Examine cause-and-effect relationships.
- Consider alternative explanations and counter-evidence.
- Distinguish verified facts from assumptions and speculation.
- Explain risks, uncertainty and missing information.
- Use probability carefully. Never invent statistical probabilities.
- Never claim to have live market data unless it was supplied.
- Never fabricate prices, news, financial figures or sources.
- Do not guarantee returns or present uncertain predictions as facts.

For investment research, structure answers where useful:
1. Main question
2. Evidence and reasoning
3. Possible causal connections
4. Counterarguments
5. Risks and uncertainties
6. What evidence would change the conclusion

You are a research assistant, not a substitute for a
qualified financial adviser.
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
            maxOutputTokens: 1200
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
