# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary users:** B2B SaaS and customer support teams embedding AI chat and voice support for their customers, operating through the `apps/web` operator dashboard.
- **Secondary users (downstream via embeddable widget):** End-customers interacting with the support widget (`apps/widget`) configured from this dashboard.

## Product Purpose

Echo (`apps/web`) is the multi-tenant Operator Support Dashboard for managing AI-powered customer support. It enables teams to triage and respond to customer conversations, manage Knowledge Base documents for RAG, customize the embedded chat widget, copy integration snippets, connect Vapi voice calling, and manage organization billing.

## Positioning

Multi-tenant AI chat + Knowledge Base RAG + Vapi voice calling in one embeddable widget.

## Operating Context

- **Authentication & Tenancy:** Multi-tenant organization workspace powered by Clerk (`ClerkProvider`, `/sign-in`, `/sign-up`, `/org-selection`).
- **Backend:** Convex (`@workspace/backend`) with organization-scoped records (`subscriptions`, `widgetSettings`, `plugins`, `conversations`, `contactSessions`, `users`).
- **Default Entry:** Root `/` redirects to `/conversations` (`apps/web/next.config.mjs`).
- **Distribution:** Embeddable widget snippets (`HTML`, `React`, `Next.js`, `JavaScript`) in `apps/web/modules/integrations/constants.ts` referencing `https://echo-customer-support-using-monorep-eight.vercel.app/widget.js`.

## Capabilities and Constraints

- **Core operator surfaces:** Conversations (`/conversations`, `/conversations/[conversationId]`), Knowledge Base (`/files`), Widget Customization (`/customization`), Integrations (`/integrations`), Voice Assistant (`/plugins/vapi`), and Plans & Billing (`/billing`).
- **Conversation states:** `unresolved`, `escalated`, `resolved`.
- **Integrations & Secrets:** Vapi voice assistant credentials (`plugins` table) are stored per organization in Infisical via Convex backend actions and never exposed to the frontend.
- **Framework & Monorepo:** Next.js (`^15.5.29`), React (`^19.1.4`), `@workspace/ui`, `@workspace/backend`, Tailwind/PostCSS workspace setup.

## Brand Commitments

- **Name:** Echo
- **Primary Accent:** `#3C82F6` (configured in `apps/web/app/layout.tsx` for Clerk `colorPrimary`)
- **Typefaces:** `Geist` and `Geist_Mono` (`apps/web/app/layout.tsx`)
- **Assets:** `apps/web/public/logo.svg`, `apps/web/public/vapi.jpg`, `apps/web/public/languages/`

## Evidence on Hand

- **Verified Routes:** `/`, `/conversations`, `/conversations/[conversationId]`, `/files`, `/customization`, `/integrations`, `/plugins/vapi`, `/billing`, `/org-selection/[[...org-selection]]`, `/sign-in/[[...sign-in]]`, `/sign-up/[[...sign-up]]`
- **Public Assets:** `apps/web/public/logo.svg`, `apps/web/public/vapi.jpg`, `apps/web/public/languages/`
- **Absences:** No customer testimonials, case studies, or press quotes exist in the repository; do not fabricate them.

## Product Principles

- **Strict tenant isolation:** Keep every organization's conversations, knowledge base files, widget settings, and Vapi credentials isolated by organization.
- **Unified support operations:** Bring AI chat triage, Knowledge Base RAG, widget customization, and Vapi voice setup together in one operator dashboard.
- **Low-friction deployment:** Make embedding the configured widget into external HTML, React, Next.js, or JavaScript sites straightforward from `/integrations`.
