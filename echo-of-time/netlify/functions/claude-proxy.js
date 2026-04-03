exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const allowedOrigins = [
    process.env.URL,
    process.env.DEPLOY_URL,
    "http://localhost:3000",
    "http://localhost:8888",
  ].filter(Boolean);

  const origin = event.headers.origin || "";
  const isAllowed =
    allowedOrigins.some((o) => origin === o) ||
    origin.endsWith(".netlify.app");

  if (!isAllowed) {
    return {
      statusCode: 403,
      body: JSON.stringify({ error: "Origin not allowed" }),
    };
  }

  const corsHeaders = {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: corsHeaders, body: "" };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Invalid JSON body" }),
    };
  }

  // Safety guardrails: limit what callers can request
  const safePayload = {
    model: "claude-sonnet-4-20250514",
    max_tokens: Math.min(body.max_tokens || 500, 1000),
    system: body.system || "",
    messages: (body.messages || []).slice(-10), // max last 10 turns
  };

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(safePayload),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        statusCode: response.status,
        headers: corsHeaders,
        body: JSON.stringify({ error: data.error || "API error" }),
      };
    }

    return {
      statusCode: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify(data),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Proxy server error", detail: err.message }),
    };
  }
};
