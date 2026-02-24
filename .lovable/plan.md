
# Add JV and Investor Inquiries to Admin Dashboard

## What's Changing

The admin dashboard at `/admin/dashboard` will be upgraded with **three tabs** so you can view all submissions in one place:

1. **Leads** (existing) -- property seller leads from the main form
2. **JV Inquiries** -- joint venture partner submissions from `/jv`
3. **Investor Inquiries** -- investor submissions from `/investors`

## How It Will Work

- When you log in at `/admin`, you'll see three tabs at the top of the dashboard
- Each tab shows its own table with the relevant columns
- A count badge on each tab shows how many submissions are in that category
- Everything stays protected behind your admin login

## Tab Details

| Tab | Columns Shown |
|-----|--------------|
| Leads | Name, Property Address, Phone, Email, Date |
| JV Inquiries | Name, Phone, Email, Message, Date |
| Investor Inquiries | Name, Phone, Email, Investment Areas, Property Types, Message, Date |

## Database Changes

- **RLS policies** need to be added so authenticated (admin) users can **read** JV and investor inquiries (currently only INSERT is allowed on those tables)
- No new tables needed

## Technical Details

**File modified:** `src/pages/AdminDashboard.tsx`

- Add tabs using the existing Radix UI Tabs component (`@radix-ui/react-tabs`)
- Fetch data from all three tables (`leads`, `jv_inquiries`, `investor_inquiries`) on load
- Display each in its own tab panel with the appropriate table columns
- Style tabs with the existing black and gold theme

**Database migration (2 new RLS policies):**
- `jv_inquiries`: Allow SELECT for authenticated users
- `investor_inquiries`: Allow SELECT for authenticated users
