# Butter Typeahead

## Public URL

https://butter-typeahead.onrender.com

First load may take ~50s (free Render instance).

## Send an email

```bash
curl -X POST https://butter-typeahead.onrender.com/emails \
  -H "Content-Type: application/json" \
  -d '{"to":"you@example.com","subject":"hi","body":"Hello World! The US state selected is: Alabama"}'
```

Check spam if it doesn't arrive.

## Run locally

1. `npm install` in `client` and `server`
2. Add `server/.env`:
   ```
   BREVO_API_KEY=your_key
   SENDER_EMAIL=your_verified_sender
   ```
3. `npm run dev` in `server`, then in `client`
4. Open http://localhost:5173