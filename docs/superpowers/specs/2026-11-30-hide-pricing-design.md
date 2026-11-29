# Hide pricing sitewide, strengthen the contact CTA

## Problem

Several leads disengaged after seeing Hexspire's pricing (homepage Packages section, `/pricing` comparison table). The fix is to remove every visible dollar amount and pricing comparison from the site, funnel every "what does this cost" moment into the contact form instead, and make it easier to reach that form from anywhere on the site.

Scope note: this spec covers pricing visibility and contact CTAs only. Adding a new portfolio case study (a separate request from the same conversation) is a later, independent spec.

## Removed entirely

- **`Packages.tsx`** — the 3-tier homepage section (Launch MVP / Growth Platform / SaaS Platform cards with prices). Remove its import and usage from `src/app/page.tsx`.
- **`/pricing` route** — delete `src/app/pricing/page.tsx` (and the directory, once empty). Add a redirect in `next.config.ts`'s `redirects()` from `/pricing` to `/`, so old links and search results land somewhere live instead of 404ing.
- **`src/data/packages.ts`** and **`src/data/pricing-comparison.ts`** — once `Packages.tsx` and the `/pricing` page are gone, these data files have no remaining consumer. Delete them.
- **The `plan` pill selector in `Contact.tsx`** (Launch MVP / Growth Platform / SaaS Platform / Not sure yet) and the `hexspire:select-plan` CustomEvent plumbing in both `Contact.tsx` (listener, `onSelectPlan`, the `PLAN_BUDGET` map) and `Packages.tsx` (dispatcher — moot once the component is deleted). The tier names only made sense when Packages displayed them publicly; without that, they're an orphaned selector. The `budget` field in the contact form schema stays unchanged — asking a lead their own budget directly in the form is normal lead qualification, not the "advertised pricing" problem this change targets.
- **Dollar amounts in `JsonLd.tsx`** — remove the `price` and `priceCurrency` fields from each `Offer` in `hasOfferCatalog` (Launch MVP / Growth Platform / SaaS Platform). Keep the offer `name`/`description` entries; only the numeric fields come out, since Google can render `price` as visible pricing directly in search results before a click-through.

## Rewired (relabeled and repointed, not deleted)

- **Navbar** (`src/components/layout/Navbar.tsx`) — the `NAV_LINKS` entry `{ label: 'Pricing', href: '#packages' }` becomes a contact-pointing entry (e.g. `{ label: 'Get a Quote', href: '#contact' }'`).
- **Footer** (`src/components/layout/Footer.tsx`) — the `{ href: '/#packages', label: 'Pricing' }` link gets the same relabel/repoint treatment, to `/#contact` (Footer links use absolute paths, unlike Navbar's SPA-anchor handler, so the leading `/` is kept).
- **Case study page CTA button** (`src/app/work/[slug]/page.tsx`, the "See Pricing" button near line 875) — relabel (e.g. "Get a Quote") and repoint from `/pricing` to `#contact` (or `/#contact` given this is a non-homepage route).

## Rewritten (content changes, no structural removal)

- **Three budget-objection FAQs in `src/data/faqs.ts`** (`$5,000 seems like a lot...`, `How is this cheaper than a typical agency quote?`, `What if I am not happy with the result?`) — keep the existing reasoning (speed/certainty vs. DIY, why it beats a slower agency process, the 70%-at-handover protection) but remove the literal `$5,000` figure from the question and answer text. Rephrase the question itself too (e.g. "Isn't a custom build expensive?") since it currently leads with the dollar amount.
- **New qualitative cost FAQ** — add one new entry answering "How much does a project cost?" with no dollar figures: cost scales with scope, ranges from a focused MVP to a full platform build, and a scoped quote comes back within 24 hours of describing the project. Placed near the reworded objection FAQs.

## Left alone (no dollar figure attached, so no sticker shock)

- "Fixed pricing" chip in `Hero.tsx` ("Fixed pricing · 30% advance, 70% on handover · Source code always yours")
- "Fixed Pricing" feature badge in `src/data/features.ts`
- "at a fixed price" SEO copy in `src/app/layout.tsx` metadata/description
- Case study footer CTA copy in `src/app/work/page.tsx` / `src/app/work/[slug]/page.tsx` ("Fixed price, full source code, shipped in weeks...")
- `PaymentStructure.tsx` (the 30/70 payment split and handover terms — this is payment structure, not pricing, and carries no dollar amount)
- `GuidedBrief.tsx` — already asks the visitor's own budget range (`BUDGETS` constant) the same way `Contact.tsx`'s `budget` field does, with no tier names or dollar figures shown to the visitor. No changes needed here; confirmed consistent with the new approach during review.

None of the above mention a specific number; they communicate "predictable, fixed-scope engagement" as a value proposition, which is different from the sticker-shock problem (an unprompted dollar amount) this change is fixing.

## New: desktop sticky CTA

Add a persistent CTA for desktop that mirrors `MobileStickyCTA.tsx`'s existing behavior (appears after scrolling past the hero, hides while `#contact` is in view, uses `PRIMARY_CTA_LABEL` and the same click handling for cal.com vs. contact-form fallback). The existing component is a `md:hidden` full-width bottom bar; the desktop treatment is a bottom-right floating pill button instead (not full-width — desktop has horizontal room, and a full-width bar would look out of place at that size), shown via `hidden md:block`, positioned `fixed bottom-6 right-6` with the same `z-index: 90` as the mobile bar (they never render simultaneously, so no stacking conflict).

Implementation approach: extract the shared scroll/contact-visibility logic into one component with a responsive layout (two visual treatments, one behavior), rather than duplicating the `useEffect`/`IntersectionObserver` logic into a second file. This matches the existing codebase's event-wiring patterns and avoids copy-pasted scroll-tracking logic drifting out of sync between two components over time.

## Out of scope

- The new portfolio case study (admin panel / user panel / Android / TV / iOS project) — separate spec, to follow once the GitHub repo is confirmed.
- The user's own personal project to be briefed later — not started.
- cal.com booking re-enablement (`BOOKING_ENABLED` in `src/lib/site.ts`) — unrelated toggle, untouched by this change.
