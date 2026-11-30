EXPIRE — NETLIFY REBUILD (BASED ON YOUR UPLOADED V5 ZIP)

This rebuild keeps the existing Expire website interface and changes its AI endpoints to Netlify Functions. This means the browser does not need to run a local Node server or Chromebook Terminal.

PUBLISH ON NETLIFY
1. Extract this ZIP on your Chromebook.
2. Open https://app.netlify.com/drop and sign in.
3. Drag the extracted folder (the folder containing index.html and netlify.toml) into the Netlify Drop area.
4. After the site is created, open Site configuration / Environment variables (the exact menu label may vary).
5. Add an environment variable named OPENAI_API_KEY and set its value to your own OpenAI API key. Do not put the key in index.html or share it in chat.
6. Trigger a new deploy after adding the variable.
7. Open your site and test Grocery Planner.

IMPORTANT
- This ZIP is based on the uploaded file named Expire_V5_Grocery_Planner(1).zip. Its internal folder is expire_website_v3; the README inside called the grocery planner V5. It may not include later V6 changes that were not in the upload.
- The AI features require an OpenAI API key and an OpenAI API account with billing/credits enabled. API usage may cost money.
- Store suggestions and prices are AI estimates, not live-verified inventory or deals.
- Do not share your API key with anyone.
