const MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";

async function askAI(input) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is missing. Add it in Netlify environment variables.");
  }

  const res = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ model: MODEL, input })
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "AI request failed.");

  return (data.output || [])
    .flatMap(x => x.content || [])
    .filter(x => x.type === "output_text")
    .map(x => x.text).join("\n").trim();
}

const reply = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body)
});

exports.handler = async (event) => {
  const route = (event.path || "").split("/").pop();

  if (event.httpMethod === "GET" && route === "health") {
    return reply(200, { ok: true, aiConfigured: !!process.env.OPENAI_API_KEY });
  }

  if (event.httpMethod !== "POST") {
    return reply(405, { error: "Method not allowed." });
  }

  try {
    const body = JSON.parse(event.body || "{}");

    if (route === "chat") {
      if (!body.message) return reply(400, { error: "Enter a message." });

      const instructions = `You are Expire, a helpful kitchen and food-waste assistant.
      Help with cooking, ingredients, food storage, and meal ideas.
      Be respectful and accurate about cultural foods.
      Never claim food is safe based only on smell or appearance.
      User name: ${body.name || "not provided"}.
      Foods they have: ${JSON.stringify(body.foods || []).slice(0,3000)}.`;

      const history = (body.history || []).slice(-10).map(m => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: String(m.content).slice(0,2000)
      }));

      const answer = await askAI([
        { role: "system", content: instructions },
        ...history,
        { role: "user", content: body.message }
      ]);

      return reply(200, { reply: answer });
    }

    if (route === "recipe") {
      if (!body.ingredients) return reply(400, { error: "Enter ingredients." });

      const raw = await askAI([
        { role: "system", content: "Create practical recipes. Return valid JSON only, without markdown." },
        { role: "user", content: `Create a recipe using ingredients: ${body.ingredients}.
        Cuisine inspiration: ${body.culture || "any"}.
        Region: ${body.region || "not specified"}.
        Diet: ${body.diet || "none"}.
        Style: ${body.style || "any"}.
        Return JSON with name, culture, region, emoji, time, desc, ingredients, steps.
        Be honest if it is a creative variation rather than a traditional recipe.` }
      ]);

      const recipe = JSON.parse(raw.replace(/^```json\s*/i, "").replace(/\s*```$/, ""));
      return reply(200, { recipe });
    }

    if (route === "grocery-plan") {
      const { budget, family, days, location, dietary, meals, foods } = body;

      if (!budget || !family || !days?.length || !location) {
        return reply(400, { error: "Please enter your budget, family size, days, and location." });
      }

      const raw = await askAI([
        {
          role: "system",
          content: `You are a budget-conscious grocery planner.
          Keep the estimated total within the budget.
          Use realistic family portions and reuse ingredients.
          Store prices and availability are estimates, never claim live deals or inventory.
          Return valid JSON only, without markdown.`
        },
        {
          role: "user",
          content: `Plan groceries for ${family} people.
          Total budget: $${budget}.
          Location: ${location}.
          Days: ${days.join(", ")}.
          Meals: ${meals || "lunch and dinner"}.
          Dietary needs: ${dietary || "none"}.
          Food already available: ${JSON.stringify(foods || [])}.
          Return JSON with estimated_total, budget_note, days (each with day and meals; each meal has meal, name, description), stores (name, why, best_for), shopping_list (item, quantity, estimated_price), and tips.
          Include each requested day exactly once.`
        }
      ]);

      const plan = JSON.parse(raw.replace(/^```json\s*/i, "").replace(/\s*```$/, ""));
      return reply(200, { plan });
    }

    return reply(404, { error: "Unknown API route." });

  } catch (error) {
    return reply(500, { error: error.message || "Something went wrong." });
  }
};
