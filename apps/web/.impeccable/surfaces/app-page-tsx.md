---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["modules/landing/ui/views/landing-view.tsx"]
---

# Surface Brief: Echo Landing Page (`apps/web/app/page.tsx`)

- **Scope:** `apps/web/app/page.tsx`, `apps/web/modules/landing/`
- **Mode:** Persuade
- **Audience:** B2B SaaS founders, product engineers, and customer support leads evaluating an embeddable AI chat + Knowledge Base RAG + Vapi voice support system.
- **Job:** Understand what Echo unifies, test both the customer widget and operator dashboard interactively, and click **Try Echo** (`/sign-up`).
- **Constraints:** No fabricated metrics, testimonials, or unverified claims. Preserve Clerk auth and `/conversations` dashboard routes.

## Direction contract

- **THESIS:** Let visitors operate Echo's two halves—the Customer Widget and the multi-tenant Operator Dashboard—side by side in the first viewport, refusing static marketing screenshots and generic hero-plus-3-card SaaS templates.
- **OWN-WORLD:** Crisp light editorial-app ground (`#f8fafc` / `#ffffff`) anchored by Echo's `#3C82F6` primary accent, `Geist` display/UI type, `Geist Mono` embed snippets, and 1px zinc borders inherited from `apps/web` and `@workspace/ui`.
- **STORY:** A visitor understands within seconds that Echo unifies AI chat, Knowledge Base RAG, and Vapi voice in one embeddable widget; believes it by testing both the live customer chat/voice flow and operator triage queue; and clicks **Try Echo** (`/sign-up`).
- **FIRST VIEWPORT:** Top navigation (`Echo` logo, `Sign in`, `Try Echo`), concise thesis headline + `Try Echo` primary CTA, and a full-width interactive **Channel Workbench** (`Operator Dashboard` | `Customer Widget` | `1-Line Embed` tabs + live `<script>` bar).
- **FORM:** Interactive Channel Workbench, candidate 1 of 3 dealt (position 5 of 7), `seed:e176f79eddb512b0`.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
