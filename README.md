# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)

## Deal Scraper (Admin > Deal Scraper tab)

Sources active on-market listings that look like fix-and-flip candidates and lets you text the listing agent
directly from the admin dashboard.

**How it works**

1. `fetch-deals` (Supabase Edge Function) queries the [RentCast](https://www.rentcast.io/api) listings API for a
   city/state/zip — RentCast returns the listing agent's name/phone/email/brokerage directly, so no HTML scraping
   of Zillow/Redfin/Realtor.com is involved (that would violate their Terms of Service and get blocked quickly).
2. Each listing is scored 0-100 for "fixer" signals: keywords in the remarks (fixer-upper, TLC, as-is, cash only,
   rehab, distressed, etc.), days on market, year built, and price-per-sqft. Results are stored in
   `scraped_listings`, with the deduped agent contact in `agents`.
3. From the Deal Scraper tab you can review listings sorted by score and send a text to the listing agent via
   `send-agent-sms`. An optional `sms-webhook` function handles inbound replies and STOP opt-outs.

**Required setup**

Set these as Supabase Edge Function secrets (Project Settings > Edge Functions > Secrets, or `supabase secrets set`):

| Secret | Required for | Notes |
| --- | --- | --- |
| `RENTCAST_API_KEY` | `fetch-deals` | Sign up at rentcast.io; free tier available for testing. |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER` | `send-agent-sms` | Without these, messages are saved with status `queued_manual` so you can send them by hand — nothing texts automatically until they're set. |
| `TWILIO_WEBHOOK_URL` | `sms-webhook` (optional) | Set to the exact public URL configured in the Twilio console for inbound messages, used to verify the request signature. |

**Compliance notes (read before sending real texts)**

- This messages business contacts (real estate agents) about their own active listings, not consumers — but SMS
  rules still apply. `send-agent-sms` automatically appends an opt-out footer, blocks sends outside 8am-9pm
  (configurable time zone), and enforces a 24h cooldown per agent.
- US carriers require **A2P 10DLC campaign registration** for a Twilio number to reliably deliver business SMS —
  register your campaign before sending at volume, or messages may be filtered/blocked.
- The `sms-webhook` function honors `STOP`/`UNSUBSCRIBE` replies by flagging the agent as opted out; keep it wired
  up once you're sending real volume.
- Respect RentCast's API rate limits and Terms of Service, especially at scale.
