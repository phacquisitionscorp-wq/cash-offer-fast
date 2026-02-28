

# Add a "Thank You" Confirmation Page

## Overview

Create a dedicated `/thank-you` page that users are redirected to after submitting any form (lead form, JV inquiry, or investor inquiry). This replaces the current inline "Thank You" messages with a full-page experience.

## What Users Will See

A clean, full-page confirmation with:
- A checkmark icon
- "Thank You!" heading
- Message: "We will contact you soon. A representative from PH Acquisitions Corp will reach out within 24 hours."
- A "Back to Home" button

## Changes

### 1. New page: `src/pages/ThankYou.tsx`
- Full-screen centered layout matching the black and gold theme
- Checkmark icon, thank you heading, confirmation message
- "Back to Home" button linking to `/`

### 2. Update routing: `src/App.tsx`
- Add `/thank-you` route pointing to the new page

### 3. Update `src/components/LeadForm.tsx`
- After successful submission, redirect to `/thank-you` using `useNavigate()` instead of showing the inline success message

### 4. Update `src/pages/JVPartners.tsx`
- After successful submission, redirect to `/thank-you` instead of showing the inline success message

### 5. Update `src/pages/Investors.tsx`
- After successful submission, redirect to `/thank-you` instead of showing the inline success message

## Design
- Same black and gold styling as the rest of the site
- Centered layout with the gold glow effect
- Clean, professional, and reassuring

