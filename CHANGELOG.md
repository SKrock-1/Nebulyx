# Changelog






## [1.14.0] — 2026-12-30

### Added
- LinkedIn profile and company page links in the structured data on the home, about and journal pages

## [1.13.0] — 2026-12-28

### Added
- Direct answers on the startup checklist and online store articles and the YouTube automation project, based on real search queries

## [1.12.0] — 2026-12-28

### Added
- Direct answer on the Chandigarh page: what you get from a website design studio

## [1.11.0] — 2026-12-19

### Added
- Instagram webhook endpoint (/api/instagram/) that verifies Meta's signature and emails each comment and message event
- Data deletion instructions in the privacy policy

### Changed
- Privacy policy covers mobile numbers, Instagram and WhatsApp messages, and Vercel Web Analytics

## [1.10.0] — 2026-12-15

### Added
- WhatsApp chat button on every page and "WhatsApp us" links next to each email link
- Required mobile number on the scoping call and free AI check forms
- Lead emails with one-tap WhatsApp buttons: reply link for the team, chat link in the visitor's confirmation

### Changed
- Context-specific WhatsApp starter messages per page

## [1.9.0] — 2026-11-26

### Added
- Chandigarh landing page (/website-design-chandigarh/) with local Service and FAQ structured data, linked from every footer
- Journal article on cutting failed deliveries and RTO on Shopify with automation
- Vercel Web Analytics on every page

## [1.8.0] — 2026-11-26

### Added
- Work section at /work/ with six case studies: DataBahn, Vibe3D and Ecavo websites, plus three client AI systems with illustrated covers
- Phone homepage in the Labs style: proof-led hero, swipeable work showcase, 3-step price builder that pre-fills the booking form
- Strict Content Security Policy with a build check that fails on unapproved inline scripts

### Changed
- Phones skip the 3D world, smooth-scroll library and intro for faster loading and native scrolling
- Desktop work fly-through shows all six projects and animates on one loop without re-rendering
- Positioning: fixed price agreed in writing replaces 21-day sprint claims; booking buttons say Request
- Booking form: no preselected answers, inline error messages, light bottom sheet on phones

### Fixed
- Lead API rejects cross-site and unexpected requests and strips line breaks from email fields
- Cron endpoint fails closed and compares its secret in constant time
- Off-screen illustrations pause, removing scroll jank on service pages

## [1.7.0] — 2026-11-20

### Added
- Free AI visibility check page (/ai-visibility-check/) with lead form, sample report, FAQ, Service/FAQPage/BreadcrumbList schema and share image
- Free AI check links in every footer, on the AI search service page and in the AEO/GEO article

### Changed
- Background shapes redrawn as Nebulyx space motifs: star cluster, comet, ringed planet, nebula cloud, slab and orbit ring

## [1.6.1] — 2026-11-19

### Added
- SKROCK signature draws itself in on the About page; founders' knowsAbout added to schema

### Changed
- Founder cards redesigned: glossy corner-cut initial badges with a shine sweep, drifting aurora band, hover lift, focus tags and bold bios

## [1.6.0] — 2026-11-19

### Added
- Journal at /journal/ with four founder guides signed by Sonu Kumar (SKROCK), BlogPosting and Blog schema, per-article share images and links to the matching service
- Hand-drawn SKROCK signature in the article author box
- Founders section on the About page (Sonu Kumar and co-founder Hari Haran); both founders in ProfessionalService schema

### Changed
- Journal linked from headers, footers, llms.txt and the sitemap (14 URLs)

## [1.5.0] — 2026-11-19

### Added
- About page (/about/) with how-we-work principles, process, services and contact, plus AboutPage and BreadcrumbList schema
- Per-page Open Graph images for the five service pages and the About page

### Changed
- About linked from the service page header and every footer, and from llms.txt; sitemap now lists 9 URLs

## [1.4.3] — 2026-11-19

### Added
- Weekly Vercel cron that makes one read call to Brevo so the API key is not disabled after 90 days without use

## [1.4.2] — 2026-11-19

### Added
- Service pages: what we need from you, what affects the price, tools we often use, and two more FAQs each (711-792 words per page)
- Lead form logs the Brevo error status so delivery failures can be diagnosed

## [1.4.1] — 2026-11-19

### Added
- llms.txt summary for AI assistants and an IndexNow key
- favicon.ico, 48 px and 192 px icons, apple-touch-icon and a raster logo
- WebSite structured data; organisation logo now a PNG
- Security headers: frame-ancestors CSP, X-Frame-Options, Permissions-Policy

### Fixed
- Service page meta descriptions trimmed to 155 characters or fewer

## [1.4.0] — 2026-11-19

### Added
- Five service pages (websites, AI automation, social media, AI search, online stores) with Service, Breadcrumb and FAQ schema, pre-rendered and listed in the sitemap
- Google Labs-inspired service page design: dark hero with drifting cards, warm light body, spring entrances, scroll-filled statement text and animated service visuals
- Trailing-slash redirects on Vercel so each service page has one URL

### Changed
- Homepage footer reduced to one row; service page links moved into the Services section

## [1.3.0] — 2026-11-18

### Added
- Pre-rendered homepage HTML so search engines and AI crawlers can read the content
- robots.txt, sitemap.xml, FAQPage and ProfessionalService structured data, Open Graph image
- Privacy Policy and Terms pages, contact email and Instagram links
- Enquiry form delivered by email through a Vercel function

### Fixed
- All FAQ answers are now in the page HTML
- Hero text shows from first paint (LCP)

## [1.2.0] — 2026-11-13

### Added
- Hero N logo built from thousands of stars that scatter on scroll

### Changed
- Closing NEBULYX wordmark is a subtle hairline glass outline
- Smoother chapter handoffs, with the 3D world in step with the text

### Removed
- Blue slanted wipe banners between chapters

## [1.1.0] — 2026-11-06

### Added
- Scroll fly-through world, N logo intro dive, 3D glass logo and Work fly-by gallery
- Lighter render tier for phones and low-power devices

### Changed
- New N logo across the site and favicon
- Headings use Chakra Petch; chapters use angled motion and slanted wipes

### Fixed
- Pinned chapters and the 3D view no longer shift when a phone address bar collapses
