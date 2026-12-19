# Instagram comment-to-DM automation (free, self-hosted)

> **Superseded (2026-12-19).** This moved to a separate SaaS project, nebulyx-autodm (private repo SKrock-1/nebulyx-autodm, plan in its `docs/PLAN.md`). The website's `/api/instagram` webhook was removed in 1.11.1. Kept for history.

Date: 2026-12-19 · Account: @nebulyx_ai · Reference product: LinkPlease (linkplease.co)

## Goal

Someone comments a keyword (for example `LINK`) on a Nebulyx post or Reel. Within seconds they get:

1. A public reply to the comment ("Sent you a DM 📩")
2. A private DM with the link, and optionally a "follow first" gate and a request for their email or phone

Everything runs on Meta's official Instagram API, at ₹0.

## What LinkPlease offers (for scope)

| Feature | LinkPlease plan | In our plan |
|---|---|---|
| Comment → DM + public reply | Free | Phase 1 |
| Re-trigger on comments from the last 7 days | Free | Phase 1 |
| DM keyword auto-reply | Free | Phase 2 |
| Story reply / reaction → DM | Free | Phase 2 |
| Ask to follow before sending | Free | Phase 1 (required) |
| Collect email / phone | Free | Phase 2 |
| Share-to-DM, Live comments | Free | Phase 3 (optional) |
| Analytics dashboard | Pro ₹399/mo | Phase 3 |
| AI message variants, AI comment moderation | Super ₹799/mo | Phase 3 (optional) |
| Limits | Free: 1,000 DMs and 1,000 contacts a month | Meta's limits only |

## Architecture (all free tiers)

```
Instagram comment ─► Meta webhook ─► /api/instagram (Vercel function)
                                        ├─ check X-Hub-Signature-256 (app secret)
                                        ├─ match keyword rule (src/data/igRules.js)
                                        ├─ POST /{ig-user-id}/messages  recipient.comment_id → private reply DM
                                        ├─ POST /{comment-id}/replies   → public reply
                                        └─ new lead → Brevo contact (free) + team email
Weekly cron ─► /api/ig-token-refresh ─► refresh the 60-day long-lived token
```

| Piece | Free option | Note |
|---|---|---|
| Webhook + API calls | Vercel function in this repo | Already deployed. Check Hobby plan terms (non-commercial); Cloudflare Workers free tier is the fallback |
| Keyword rules | `src/data/igRules.js` in git | Phase 3 moves them to a database with an admin page |
| Token storage | Vercel env var + refresh cron | Phase 3: database row |
| Contacts / leads | Brevo contacts API (free plan) | Already used for lead emails |
| Database (Phase 3) | Neon Postgres free or Upstash Redis free | Only needed for the dashboard and analytics |
| Meta API | Free | Instagram messaging has no per-message fee (unlike WhatsApp) |

## Follow gate (required): follow first, then the link

1. Comment with the keyword → public reply ("Check your DMs 📩") + private reply DM: "Follow @nebulyx_ai to unlock the link, then tap the button" with a button **"I followed ✅"** (postback).
2. Tapping the button sends a `messaging_postbacks` webhook event and opens the 24-hour messaging window.
3. The webhook calls `GET /{IGSID}?fields=is_user_follow_business` (user profile API).
4. `true` → send the link DM (button "Open link"), save the lead, done.
5. `false` → "Looks like you haven't followed yet. Follow @nebulyx_ai, then tap again" + the same button. After 3 failed checks, send the link anyway so the person isn't stuck.

Notes: the check reads the live follow state, so someone can unfollow later (no tool can stop that). Webhook field `messaging_postbacks` must be subscribed alongside `comments` and `messages`.

## Requirements checklist

| # | Requirement | Who | Status |
|---|---|---|---|
| 1 | @nebulyx_ai is a Business or Creator account | Sonu | To check |
| 2 | Meta developer account (developers.facebook.com) | Sonu | To do |
| 3 | Meta app (Business type) with the Instagram product, "API setup with Instagram login" | Sonu, guided | To do |
| 4 | Permissions: `instagram_business_basic`, `instagram_business_manage_comments`, `instagram_business_manage_messages` | Set in the app | To do |
| 5 | Public privacy policy page | Build: `/privacy/` (404 today) | To do |
| 6 | Data deletion instructions page or callback | Build: `/data-deletion/` (404 today) | To do |
| 7 | Terms page | Build: `/terms/` from `TERMS.md` (404 today) | To do |
| 8 | Webhook URL + verify token, subscribed to `comments` and `messages` | Build + app settings | To do |
| 9 | App switched to Live mode (no webhooks from real users in development mode) | Sonu | To do |
| 10 | Env vars in Vercel: `IG_APP_SECRET`, `IG_VERIFY_TOKEN`, `IG_ACCESS_TOKEN`, `IG_USER_ID` | Sonu | To do |
| 11 | Only if Phase 0 fails: Business Verification + App Review for Advanced Access | Sonu | Fallback |

## Meta rules and limits

- One private reply per comment, sent within 7 days of the comment.
- Private replies: about 750 per hour per account (third-party sources; check Meta's rate-limit page).
- After the person replies to the DM, a 24-hour window opens for further free messages.
- Business or Creator accounts only.
- Advanced Access and App Review are required to serve accounts you don't own. For your own account, Standard Access may be enough, but sources disagree on whether comment webhooks arrive without Advanced Access. Phase 0 settles this.

## Phases

| Phase | Scope | Estimate | Done when |
|---|---|---|---|
| 0. Validate | Privacy, terms and data-deletion pages · Meta app · webhook stub that logs events · Live mode · a friend comments | 1 day (plus Meta's review time if it fails) | A comment from a non-role account reaches the webhook log |
| 1. MVP | Keyword rules · public reply · follow-gate DM with "I followed ✅" button · follow check · link DM · dedupe · token refresh cron · lead → Brevo | 2–3 days | A non-follower who comments `LINK` gets the gate; after following and tapping, gets the link within 10 s |
| 2. Growth | DM keyword replies · story reply → DM · email/phone capture via quick replies | 2–3 days | Each trigger works end to end on the live account |
| 3. Dashboard | Neon DB · admin page for rules · counts per post · optional AI message variants | 3–5 days | Rules edited without a deploy |
| 4. Product (optional) | Sell it to clients like LinkPlease: multi-account, Advanced Access, App Review, Business Verification, Tech Provider | Weeks | Meta approves Advanced Access |

## Risks

| Risk | Mitigation |
|---|---|
| Comment webhooks need Advanced Access even for our own account | Phase 0 tests this first; fallback is App Review (free, but needs Business Verification and a screencast) |
| Vercel Hobby is for non-commercial use | Check the current plan; move the webhook to Cloudflare Workers free if needed |
| Token expires after 60 days | Weekly refresh cron (the Hobby plan allows the extra cron) |
| Spam or bans from repetitive DMs | Rotate 3–5 message variants, keep each DM useful, respect the rate limits |
| Meta retries webhooks | Dedupe on comment ID; Meta also rejects a second private reply |

## Not doing

- Unofficial tools (password login, browser bots): they break Instagram's terms and get accounts banned.
- Paid tools (ManyChat, LinkPlease Pro): not needed for one account.

## Sources

- LinkPlease: https://linkplease.co/ · https://linkplease.co/pricing
- Meta, private replies: https://developers.facebook.com/documentation/instagram-platform/private-replies
- https://flowgent.ai/blog/instagram-messaging-api
- https://setsmart.io/blog/instagram-messaging-api
- https://elevion.cc/guides/instagram-comment-to-dm
- https://coldabry.com/blog/instagram-messaging-api/
- https://zian.ai/instagram-comment-to-dm-automation/
- https://omni.z-api.io/academy/articles/instagram-messaging-api-setup-instagram-login/
- https://github.com/ilramdhan/auto-dm/blob/main/docs/meta-setup.md
- https://www.dmpop.com/instagram-comment-webhook-not-working
- https://narasi.ai/guides/instagram-comment-to-dm-automation
