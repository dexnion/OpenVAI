<img width="1920" height="1080" alt="Bleu_READMEIMAGE" src="https://github.com/user-attachments/assets/9dc44f14-1cad-4de4-a59f-4f096ec4a777" />

<!-- <h1>A Privacy-Focused Voice-Mode AI for the Blind</h1> -->
<p><strong>Bleu</strong> is an OSS prototype recreation of ChatGPT's Voice functionality that is focused on one thing: privacy. Rather than your conversations being picked up and trained upon by OpenAI (stored as conversational data in their terms of service), Bleu leverages the new SpeechRecognition Web API and sends it to our backend which generates a response and synthesizes it into voice (no logging). All conversations are stored as React states and dissapear upon refresh.</p>

<h2>Required Dependencies:</h2>
<ul><li>NodeJS/Bun</li><li>API token and BaseURL from your favorite AI Provider (e.g. <a href="https://openrouter.ai">OpenRouter</a>)</li><li>GMI Cloud API Key</li></ul>

<h2>How to Begin</h2>
<ol><li>Create a .env file and fill in BASE_URL with the Base URL from your favorite provider and AI_URL with the API Key of said provider</li><li>Create a new environment variable: API_KEY for your GMICloud Inference Key</li><li>Run <code>bun install</code> or <code>npm install</code> and then run <code>bun run dev</code> or <code>npm run dev</code></li></ol>

That's it! Bleu works locally and leverages the <code>/api/chat</code> route for inference and chat.

Note: <strong>This project placed 2nd in the Nevada TSA State Conference for Software Development.</strong>
