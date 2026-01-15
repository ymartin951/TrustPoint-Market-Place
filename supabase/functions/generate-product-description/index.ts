import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface RequestBody {
  imageUrl: string;
  category?: string;
  condition?: 'new' | 'used' | 'refurbished';
  price?: number;
  location?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  const aiEnabled = Deno.env.get("AI_DESCRIPTION_ENABLED") === "true";
  if (!aiEnabled) {
    return new Response(
      JSON.stringify({
        error: "AI description service is currently disabled."
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  try {
    const { imageUrl, category, condition, location } = await req.json() as RequestBody;

    if (!imageUrl) {
      return new Response(
        JSON.stringify({ error: "Image URL is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiApiKey) {
      return new Response(
        JSON.stringify({ error: "AI service not configured" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const systemPrompt = `You are a product description assistant for TrustPoint Marketplace in Ghana.

RULES:
1. Generate honest, clear descriptions based ONLY on what you can see in the image
2. Do NOT invent specifications you cannot visually confirm
3. Use simple, friendly English suitable for everyday Ghanaians
4. Keep it short and practical
5. Always include a safety reminder about inspecting before purchase

STRUCTURE:
1. Short Title (1 line)
2. Overview (2-3 sentences)
3. Key Features (3-5 bullet points)
4. Condition Note (1-2 sentences)
5. Call to Action + Safety reminder

TONE: Friendly, honest, no hype, no emojis, no ALL CAPS.`;

    const userPrompt = `Generate a product description for this item.

Additional context:
${category ? `- Category: ${category}` : ''}
${condition ? `- Condition: ${condition}` : ''}
${location ? `- Location: ${location}` : ''}

Analyze the image and create a description following the exact structure provided.`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: userPrompt,
              },
              {
                type: "image_url",
                image_url: {
                  url: imageUrl,
                },
              },
            ],
          },
        ],
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("OpenAI API error:", error);

      return new Response(
        JSON.stringify({
          error: "We couldn't clearly understand the product from the image. Please add more details or upload a clearer photo."
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const data = await response.json();
    const description = data.choices[0]?.message?.content || "";

    if (!description) {
      return new Response(
        JSON.stringify({
          error: "Could not generate description. Please try again or write manually."
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(
      JSON.stringify({
        description,
        generated_at: new Date().toISOString(),
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );

  } catch (error) {
    console.error("Error generating description:", error);

    return new Response(
      JSON.stringify({
        error: "Failed to generate description. Please try again."
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
