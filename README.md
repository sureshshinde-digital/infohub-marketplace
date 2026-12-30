# INFOHUB — Global Market Intelligence

INFOHUB is a separate market research reports marketplace project.

## Stack
- Next.js App Router
- React + TypeScript
- Responsive custom CSS
- Planned: Supabase (database, authentication and private PDF storage)
- Planned: payment gateway with verified webhooks and secure download links

## Current status
The initial responsive public landing page is in place. Report cards currently contain clearly identified sample content only; they are not purchasable products. No payment processing, customer accounts, PDF storage, or admin dashboard has been connected yet.

## Local development
```bash
npm install
npm run dev
```

## Safety and separation
This repository is independent of the existing portfolio repository. Do not add private report PDFs or payment secrets to Git. Configure secrets only through the hosting provider's environment variables.
