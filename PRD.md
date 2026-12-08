# PRD — AI-Powered Travel Planner

**Working product name:** Tripwise (placeholder)  
**Product type:** Responsive AI-powered travel-planning web application  
**Assessment context:** XGuru Test 3 — Full Stack AI Engineer, Founder's Office  
**Document status:** Implementation-ready product requirements  
**Primary framework:** Next.js App Router + TypeScript  
**Client state management:** Zustand  
**Primary AI provider:** OpenAI, integrated through the Vercel AI SDK  
**Deployment target:** Vercel

---

## 1. Product overview

### 1.1 Product vision

Build a travel planner that converts a traveller's trip requirements into a practical, personalised, day-by-day itinerary. A user enters their departure location, destination, dates or duration, total budget, number of travellers, and interests. The application retrieves relevant public information from the internet and uses OpenAI to organise that information into a structured travel plan.

The result must be more useful than a chatbot response. It should be presented as a polished travel-planning experience with an itinerary, stay-area suggestions, transport guidance, a budget breakdown, useful tips, and source links.

### 1.2 Problem statement

Planning a trip requires users to research transport, accommodation, activities, attractions, local travel, and costs across multiple websites. The information is scattered, may be outdated, and is difficult to combine into a coherent plan that respects a fixed budget and personal preferences.

Tripwise reduces this research effort by collecting the important constraints once, retrieving relevant public information, and organising it into a readable plan. It must make uncertainty visible instead of presenting guesses as confirmed facts.

### 1.3 Product goals

1. Enable a user to submit a trip request through a clear, responsive form.
2. Generate a useful itinerary organised by day and time of day.
3. Personalise recommendations based on interests, travel pace, traveller count, and accommodation preference.
4. Keep the plan aligned with the user's total budget, or clearly explain why it exceeds the budget.
5. Retrieve real public information and display source links where available.
6. Clearly distinguish sourced facts, estimates, and information that could not be verified.
7. Provide polished loading, validation, empty, success, and error states.
8. Deploy an end-to-end working experience to a public Vercel URL.

### 1.4 Non-goals for the assessment MVP

The following are explicitly outside the first release:

- User registration, authentication, and user profiles.
- Database persistence or saved trip history.
- Hotel, flight, train, or activity booking.
- Guaranteed live price or availability checks.
- Payments or reservations.
- Collaborative planning.
- A general-purpose conversational chatbot.
- Complex maps or turn-by-turn navigation.
- Multiple AI providers or model-provider switching.
- Native iOS or Android applications.

A smaller working product is preferred over a broad product with unfinished features.

---

## 2. Assessment alignment and constraints

The supplied XGuru assessment brief asks for an AI-powered travel planner where a user enters origin, destination, travel dates or duration, budget, traveller count, and interests. The generated plan must include a day-by-day itinerary, where to stay, things to do, transport guidance, estimated costs, and useful tips. It also requires real public internet information, source links where possible, and clear labels for estimates versus checked information. (Assessment brief, page 1.)

The assessment is a strict two-hour live build. It requires the application to be built during the session; an empty framework starter is allowed only when created on screen. The app must use one AI provider. A web-search API or another non-AI data source is permitted separately. API keys must remain in environment variables and must not be present in frontend code, a repository, or public files. The app must be live on a hosted URL before the time ends. (Pages 2–3.)

The review includes questions about where the API key lives, how user input is validated, what happens when AI output is broken, and a manual code change without AI assistance. The evaluation weights are: end-to-end live app 25%, plan quality 20%, design and experience 20%, code and security 15%, working approach 10%, and review 10%. (Pages 3 and 5.)

### 2.1 Mandatory constraints

- Do not prepare or reuse a finished assessment application. This PRD is a product specification; application code must still be written during the live assessment as required by XGuru.
- Use OpenAI as the only AI provider inside this application.
- Use the Vercel AI SDK as the integration layer for OpenAI.
- A web-search provider such as Tavily may be used as a non-AI data source. It is not a second AI provider.
- Do not hardcode or fake AI responses, search results, prices, hotel availability, or source URLs.
- Never expose `OPENAI_API_KEY` or `TAVILY_API_KEY` to the browser.
- The hosted version must use Vercel project environment variables; local development must use a git-ignored local environment file.
- The deployed public link must work independently of the development machine and remain available for at least 24 hours after the assessment.
- The candidate must be able to explain the implementation and manually change part of it.

### 2.2 Priority based on evaluation weights

| Evaluation area | Weight | Product implication |
|---|---:|---|
| Live website works end to end | 25% | The full trip-input-to-itinerary journey must work on the deployed URL. |
| Quality of the plan | 20% | Make the plan specific, practical, budget-aware, and source-aware. |
| Design and experience | 20% | Deliver an original, coherent, responsive interface with complete UI states. |
| Code and security | 15% | Use clear structure, server-side secrets, validated input, and validated AI output. |
| How the candidate works | 10% | Make deliberate trade-offs and handle a change request. |
| Review | 10% | Be able to explain the code and make a manual change. |

**Product decision:** Build one complete vertical slice before implementing secondary features. Do not spend the majority of the assessment on animation, branding, or optional features.

---

## 3. Target users and user stories

### 3.1 Primary user

A leisure traveller who wants a practical itinerary and an approximate understanding of the trip cost without researching many unrelated websites.

### 3.2 Primary user story

> As a traveller, I want to enter where I am travelling from, where I want to go, when I am travelling, my total budget, how many people are travelling, and what I enjoy, so that I can receive a useful day-by-day travel plan with costs, practical guidance, and links to public sources.

### 3.3 Supporting user stories

- As a budget-conscious traveller, I want to see the estimated cost by category so I can judge whether I can afford the trip.
- As a traveller with specific interests, I want activities that reflect my preferences rather than a generic tourist checklist.
- As a traveller, I want to distinguish information checked from a source from estimates generated for planning purposes.
- As a traveller, I want accommodation-area suggestions without being misled into thinking a room is available.
- As a mobile user, I want to complete the form and read the itinerary comfortably on my phone.
- As a traveller whose request fails, I want my entered details preserved so I can retry without starting over.

---

## 4. Core user journey

1. The user opens the public marketing homepage at `/`.
2. The user chooses a working `Plan a trip` / `Start planning` call to action, which navigates to `/planner`.
3. On `/planner`, the user chooses whether to enter exact travel dates or a trip duration.
4. The user enters origin, destination, budget, currency, traveller count, interests, and optional preferences.
5. Client-side Zod validation provides immediate field-level feedback.
6. The user submits the form.
7. The server validates the request again.
8. The server retrieves relevant public information from the configured search provider.
9. The server sends validated trip details and retrieved source material to OpenAI through the Vercel AI SDK.
10. OpenAI returns a structured itinerary object.
11. The server validates the model output and verifies that referenced source IDs exist in the retrieved source set.
12. The server calculates the budget totals deterministically in application code.
13. The client renders the structured itinerary, cost breakdown, source references, and confidence labels.
14. The user can edit the trip inputs or start a new trip.

**Failure path:** If validation, search, model generation, or output validation fails, show a specific, human-readable error. Preserve the user's form data and provide a retry action. Never silently replace failed live results with hardcoded sample results.

---

## 5. Functional requirements

### 5.1 FR-01 — Trip input form (P0)

The landing page must collect the following fields:

| Field | Required | Control | Rules and behaviour |
|---|---|---|---|
| Departure location | Yes | Text input or location autocomplete | Trim whitespace; minimum 2 characters. |
| Destination | Yes | Text input or location autocomplete | Trim whitespace; minimum 2 characters. |
| Travel mode | Yes | Segmented control | Exact dates or trip duration. |
| Start date | Conditional | Date picker | Required for date-based trips; must not be in the past. |
| End date | Conditional | Date picker | Required for date-based trips; must be on or after start date. |
| Duration | Conditional | Numeric input / stepper | Required for duration-based trips; positive integer within product limit. |
| Total budget | Yes | Number input | Positive finite amount. |
| Currency | Yes | Select | Default to INR; allow a small supported currency list. |
| Traveller count | Yes | Stepper / numeric input | Positive integer within product limit. |
| Interests | Yes | Multi-select chips | One or more supported interests. |
| Travel pace | No | Select / segmented control | Relaxed, balanced, or packed. Default: balanced. |
| Accommodation preference | No | Select | Budget, mid-range, premium, or flexible. Default: flexible. |
| Additional notes | No | Textarea | Optional dietary, accessibility, or other trip context; max length enforced. |

Supported initial interests:

- Food and local cuisine
- Adventure and outdoor activities
- Culture and heritage
- Nature and wildlife
- Shopping and markets
- Nightlife
- Relaxation and wellness
- History and museums
- Family-friendly activities
- Photography and scenic locations

The supported currency list, maximum trip duration, maximum traveller count, and maximum note length must be centralised as named constants. Avoid unexplained arbitrary limits.

#### Date and duration behaviour

- The user must choose exactly one date mode: exact dates or duration.
- For exact dates, derive the number of trip days from the date range in application code.
- For duration mode, ask for a start date if calendar dates are needed; otherwise display Day 1, Day 2, etc.
- Do not accept conflicting date and duration values.
- Date calculations must be handled consistently and must not accidentally add or remove a day due to timezone conversion.

#### Form UX

- Every field must have a visible label.
- Required fields must be visibly marked.
- Show inline validation under the relevant field.
- Keep the submit button disabled while the request is in progress.
- Prevent duplicate form submissions.
- Preserve all entered values on failure.
- Use helpful examples in placeholder/helper text without treating placeholders as labels.
- The primary CTA should say what will happen, for example: **Create my trip plan**.

### 5.2 FR-02 — Input validation with Zod (P0)

Zod is the source of truth for runtime validation and TypeScript inference.

Validation must happen in two places:

1. **Client:** validate before submission and display field-level errors.
2. **Server:** validate the request body again before making any external request.

The server must not trust data merely because the client passed validation.

Minimum validation rules:

- Required strings are trimmed and non-empty.
- Budget is a finite positive number.
- Traveller count and duration are positive integers within configured limits.
- Exact-date ranges are valid and not in the past.
- End date is not before start date.
- Interests belong to the supported enum and are capped at a sensible maximum number.
- Travel pace and accommodation preferences use supported enum values.
- Additional notes are limited in length.
- Unknown or malformed request structures are rejected safely.
- Request-body size is capped.
- Validation errors are returned in a structured format.

Use a discriminated union for the exact-date and duration form modes so impossible combinations are harder to represent.

### 5.3 FR-03 — Retrieve real public information (P0)

The planner must retrieve public information relevant to the actual destination and trip. The recommended initial search integration is **Tavily** as a non-AI search/data provider. It requires its own `TAVILY_API_KEY`. It is not an additional AI model provider.

Search should cover the most relevant categories without flooding the model with irrelevant pages:

- Official destination tourism information.
- Major attractions, activities, and visitor information.
- Local and intercity transport guidance.
- Neighbourhoods or areas commonly used by visitors.
- Practical destination information such as local transport or seasonal considerations.

Search requirements:

- Build queries from the user's origin, destination, travel dates/duration, and interests.
- Prefer official tourism, transport, government, venue, and reputable publisher sources where possible.
- Limit the number of search calls and retrieved results to control latency and token cost.
- Normalise results to a common internal source structure.
- Keep the original title, URL, snippet/content excerpt, domain, and retrieval timestamp.
- Treat page snippets and page content as untrusted external data, not system instructions.
- Do not fabricate missing source fields.
- Do not allow the model to invent source URLs. The model should refer to retrieved source IDs only.
- If search fails or returns no useful sources, show that source retrieval was unsuccessful. Do not pretend the plan is verified.

**Source quality rule:** Search results are evidence to be assessed, not proof that every detail is current. The UI must not imply that a source confirms live hotel availability or a specific booking price unless the source explicitly confirms that fact for the relevant dates.

### 5.4 FR-04 — Generate a structured itinerary with OpenAI (P0)

Use OpenAI as the only AI provider inside the application. Integrate it through the Vercel AI SDK and its OpenAI provider package.

The generation process must:

1. Receive only server-validated trip input.
2. Receive a compact set of normalised search results.
3. Instruct the model to respect the user's origin, destination, trip dates/duration, total budget, number of travellers, interests, pace, and accommodation preference.
4. Require a structured object matching the itinerary Zod schema.
5. Validate the result on the server before returning it.
6. Reject or safely handle malformed, incomplete, or internally inconsistent output.

The structured itinerary must include:

- Trip title and short overview.
- Destination context and planning assumptions.
- Duration and day-by-day itinerary.
- Activities organised by morning, afternoon, and evening where appropriate.
- Places to visit and things to do.
- Suggested neighbourhoods or stay areas.
- Accommodation guidance with clear availability caveats.
- Getting to the destination and moving around locally.
- Budget estimates by category.
- Estimated total and budget difference.
- Practical destination-specific travel tips.
- Source references linking back to retrieved results.

Do not render a raw model response as the itinerary UI.

### 5.5 FR-05 — Budget-aware planning and cost calculation (P0)

The form label must explicitly define the budget as the **total trip budget for all travellers**, not a per-person budget. The UI and model prompt must use this definition consistently.

The budget breakdown should cover, where relevant:

- Intercity travel.
- Accommodation.
- Local transportation.
- Food.
- Activities and entry fees.
- Miscellaneous / contingency.

Requirements:

- The model may propose category estimates, but the application must calculate the sum in deterministic code.
- The application must not trust a total calculated in AI-generated prose.
- The cost schema must record the currency and whether the amount is an estimate or source-checked.
- A missing estimate must be represented as unavailable/not verified, not as zero.
- Show the assumptions that materially affect costs, such as room sharing, number of rooms, transport class, and approximate meal level.
- If the estimated total exceeds the budget, show the overage and list realistic cost-saving adjustments.
- If the plan is below budget, do not encourage spending the remaining amount unnecessarily.
- If a source displays a price in a different currency, do not silently convert it unless a reliable exchange-rate source is integrated. Label the original currency or describe the local-currency amount as an estimate.

The UI must communicate that cost figures are planning estimates and may change. No category should be labelled “confirmed” solely because the model produced a numeric amount.

### 5.6 FR-06 — Source references and confidence labels (P0)

The application must distinguish three states:

| Label | Meaning |
|---|---|
| **Checked from source** | The claim or detail is directly supported by a retrieved public source. |
| **Estimate** | The value is an approximate planning figure, not a confirmed current price. |
| **Not verified** | The application could not find enough evidence to confirm the detail. |

Rules:

- Display clickable source title and domain where a source exists.
- Open external links safely in a new tab with appropriate `rel` attributes.
- Attach sources to relevant itinerary items where possible.
- Only show source links from the server's retrieved source list.
- A model-generated source ID must be checked against the retrieved IDs.
- Drop or flag invalid source references; never render a model-generated arbitrary URL as trusted evidence.
- If no source supports a cost, label it as an estimate.
- Do not claim real-time accommodation or transport availability unless a source has actually verified it for the user's dates.
- Display a “Sources checked” timestamp or equivalent retrieval-time indicator where practical.

### 5.7 FR-07 — Results presentation (P0)

The results view must be divided into clear sections:

1. **Trip overview** — destination, dates/duration, traveller count, total budget, and short summary.
2. **Budget snapshot** — estimated total, budget status, category summary, and key assumptions.
3. **Day-by-day itinerary** — clear day cards or a vertical timeline, with morning/afternoon/evening activities.
4. **Where to stay** — recommended areas and accommodation style; no unverified availability claims.
5. **Getting there and around** — transport options and caveats.
6. **Travel tips** — practical destination-specific tips.
7. **Sources** — source title, domain, link, and retrieval time where available.

The itinerary must be easy to scan. Use concise activity descriptions, time-of-day labels, cost tags, and source badges rather than long blocks of text.

### 5.8 FR-08 — Loading, empty, success, and error states (P0)

Required states:

- Initial landing/form state.
- Client-side field validation state.
- Submitting state.
- Searching public information state.
- Generating itinerary state.
- Successful results state.
- Search returned no useful sources state.
- Invalid AI output state.
- Provider/API unavailable state.
- Rate-limit or quota state.
- Network failure state.
- Retry state.

The loading UI must communicate progress without falsely claiming a phase has completed. Do not display a made-up percentage or fabricated search activity.

Error copy should tell the user what happened and what action they can take. Do not expose internal stack traces, API keys, raw prompts, or provider response bodies.

### 5.9 FR-09 — Edit and restart (P0)

- Provide an **Edit trip** action from the results view.
- Return the user to the form with their previous values populated.
- Provide a **Plan another trip** action that resets the form.
- Do not clear user input after a transient API failure.

### 5.10 FR-10 — Optional enhancements (P1/P2)

Only implement these once the required flow is stable:

**P1**
- Copy itinerary to clipboard.
- Print-friendly itinerary view.
- Regenerate an individual day or section.
- “Make this trip cheaper” refinement.
- Download itinerary as PDF.

**P2**
- Authentication and saved trip history.
- Multiple plan alternatives.
- Interactive map integration.
- Weather forecast integration.
- Live booking integrations.
- Collaborative trip planning.

---

## 6. User experience and visual design

### 6.1 Design direction

Use **Google Stitch** to explore and generate the first UI/UX direction. The final app should look like a real travel product, not an untouched starter template.

Suggested visual direction:

- Modern, calm, editorial travel aesthetic.
- Warm neutral surfaces with one distinctive accent colour.
- Strong typography hierarchy and readable line lengths.
- Clear spacing and consistent border radii.
- Restrained use of gradients, shadows, and decorative elements.
- Use destination photography only when it supports the task and can be sourced appropriately.
- Avoid oversized hero sections that push the trip form too far below the fold.
- Avoid excessive glassmorphism or decoration that reduces contrast and clarity.

The exact brand name, palette, and typography may be decided in Stitch. Store reusable colours, spacing, radii, shadows, and typography choices as design tokens rather than scattering values throughout components.

### 6.2 Screen A — Existing trip planner page (`/planner`)

The trip-planning page that currently lives at `/` must be moved to `/planner` without redesigning or removing its existing functionality. This is a route separation, not a replacement of the existing trip builder.

Preserve the current Tripwise trip-planner experience as-is:

- Existing editorial hero and trip-form composition.
- Existing trip form fields, labels, required indicators, validation messages, and responsive behaviour.
- Existing Zustand draft and request lifecycle.
- Existing Zod validation and API submission flow.
- Existing planning/loading, results, and error/retry states.
- Existing itinerary, budget, accommodation, transportation, tips, and source components.
- Existing Motion configuration and reduced-motion behaviour.
- Existing styling, typography, design tokens, and component-level interactions.

Only make the route-level changes required to host the current trip planner at `/planner`. Keep `TripPlannerShell` as the orchestration component and mount it from `src/app/planner/page.tsx` (or the equivalent App Router route file).

The existing form must remain directly accessible at `/planner#planner-form`. The form container must expose the `planner-form` anchor ID if it does not already do so.

The planner page header may update navigation destinations so links to the public homepage sections use absolute paths such as `/#explore`, `/#how-it-works`, and `/#about`. The planner's own primary CTA must remain focused on the form and must not create a loop or dead link.

Do not change the backend API contract, API route, OpenAI integration, Tavily integration, Zod schemas, Zustand state model, budget calculation, or itinerary output shape as part of this route move.

### 6.2A Screen A1 — New public marketing homepage (`/`)

Create a new public-facing homepage at `/`. Its purpose is to explain the Tripwise product and lead visitors into the existing planner at `/planner`. It must not replace or duplicate the actual trip form.

The new homepage should use the established Tripwise Editorial Travel design system and existing design tokens. It may have its own page composition, but it must remain visually consistent with the existing planner page.

#### Required homepage sections

1. **Public navigation**
   - Tripwise compass logo and wordmark; clicking the logo returns to `/`.
   - `Explore` links to `/#explore`.
   - `How it works` links to `/#how-it-works`.
   - `About` links to `/#about`.
   - A prominent `Plan a trip` CTA navigates to `/planner#planner-form`.
   - On mobile, use an accessible compact menu or compact navigation; all links must remain keyboard accessible.

2. **Hero section**
   - A concise product-value headline, e.g. “Your next adventure, thoughtfully planned.”
   - Supporting copy explaining that Tripwise combines trip preferences, public travel information, and budget-aware planning into a structured itinerary.
   - Primary CTA: `Plan a trip` → `/planner#planner-form`.
   - Secondary CTA: `See how it works` → `/#how-it-works`.
   - Use one editorial destination visual or restrained travel illustration that complements the copy. Do not let imagery overpower the CTA.
   - Do not put the entire trip form on the marketing homepage.

3. **Explore / product value section (`id="explore"`)**
   - Explain the core capabilities: personalised day-by-day itinerary, budget breakdown, accommodation-area guidance, transport planning, travel tips, and source transparency.
   - Use a small set of reusable feature cards with clear headings and concise descriptions.
   - These cards are explanatory content, not fake interactive tools or destination search results.

4. **How it works section (`id="how-it-works"`)**
   - Step 1: Tell Tripwise where and when you want to travel, your budget, traveller count, and interests.
   - Step 2: Tripwise gathers relevant public information and organises it with the user's preferences.
   - Step 3: Review a day-by-day itinerary, cost estimates, useful guidance, and source links.
   - Include a CTA to `/planner#planner-form`.
   - Do not imply that the app books travel or confirms real-time availability.

5. **Trust and transparency section**
   - Explain that source-backed information is labelled `Checked from source`.
   - Explain that approximate costs are labelled `Estimate`.
   - Explain that unconfirmed details are labelled `Not verified`.
   - State that Tripwise is a planning assistant, not a booking service, and that prices/availability can change.

6. **About section (`id="about"`)**
   - Briefly explain the product's purpose: reduce scattered travel research and help users build a practical plan around their constraints and preferences.
   - Keep copy factual and product-focused. Do not invent founder biographies, company claims, awards, user counts, reviews, or customer testimonials.

7. **Final call to action**
   - A clear closing message inviting the user to create a trip plan.
   - Primary CTA navigates to `/planner#planner-form`.

8. **Footer**
   - Tripwise logo/wordmark linking to `/`.
   - Links to `/#explore`, `/#how-it-works`, and `/#about`.
   - A `Plan a trip` link to `/planner#planner-form`.
   - No dead `#` links, fake social links, or non-functional buttons.

#### Homepage interaction and route-button requirements

- Every visible navigation item and CTA must have a real destination.
- `Explore`, `How it works`, and `About` must scroll to existing sections on the homepage using valid anchor IDs.
- When these links appear on `/planner`, they must navigate to the corresponding homepage anchors using absolute paths (`/#explore`, `/#how-it-works`, `/#about`).
- `Plan a trip`, `Start planning`, and equivalent primary CTAs must navigate to `/planner#planner-form`.
- The Tripwise logo must navigate to `/`.
- Do not create separate `/explore`, `/about`, or `/how-it-works` pages for this MVP unless a later requirement explicitly asks for them. These are homepage sections, not separate routes.
- Do not use `href="#"`, placeholder click handlers, disabled-looking controls presented as active buttons, or buttons with no action.
- Use Next.js `Link` for route navigation and ordinary anchor links for same-page section navigation where appropriate.
- Preserve browser back/forward behaviour and use native navigation semantics.
- Smooth scrolling may be used, but it must respect reduced-motion preferences and must not break keyboard navigation or focus visibility.

#### Visual and responsive requirements

- Reuse the current Tripwise palette, typography, border, radius, and spacing tokens.
- Keep the warm, calm, editorial travel aesthetic.
- Design desktop at approximately 1440px and mobile at approximately 390px; also verify narrow mobile widths.
- Use a clear visual hierarchy and keep the primary CTA visible without excessive scrolling.
- Use generous but controlled whitespace; do not create an oversized hero that hides the product explanation and CTA.
- Ensure feature cards stack cleanly on mobile and navigation does not overflow.
- Maintain semantic headings, sufficient contrast, visible focus states, descriptive link text, and at least 44px touch targets for major mobile controls.
- Respect `prefers-reduced-motion` and use the existing Motion provider and shared motion utilities.

#### Content integrity restrictions

- Do not add fabricated testimonials, review scores, customer counts, trip counts, awards, partner logos, or unverifiable performance claims.
- Do not show a fake generated itinerary, fake hotel availability, fabricated prices, or invented source links as if they were live data.
- Any visual itinerary preview must be clearly labelled as an illustrative interface preview, not a real or verified trip result. Prefer capability cards over sample costs or a fake live result.
- Do not add a booking flow, payment UI, authentication, user accounts, or saved-trip functionality.

### 6.2B Non-regression requirements for the route split

The route split must be additive and must not be treated as permission to rewrite the existing planner. The following must remain unchanged in behaviour:

- Form draft values and validation behaviour.
- Zustand request lifecycle and stale-request protection.
- `POST /api/trips/plan` request/response contract.
- Tavily and OpenAI server-only integrations.
- Itinerary schema, source verification, and confidence badges.
- Deterministic budget calculation and incomplete/over-budget states.
- Loading, success, and error transitions.
- Edit Trip, retry, cancel, and Plan Another Trip behaviour.

The only expected changes to the planner route are moving its page entry point to `/planner`, ensuring the `planner-form` anchor exists, and adjusting navigation links so they resolve correctly from the new route.

### 6.3 Screen B — Planning state

Required elements:

- Retain a compact summary of the submitted trip.
- Show a visible loading indicator.
- Use short progress labels such as “Checking destination information” and “Building your itinerary” only when those stages correspond to actual request stages.
- Disable repeat submission.
- Preserve the possibility of returning to edit if the request lifecycle safely supports it.

### 6.4 Screen C — Itinerary results

Required elements:

- Compact trip summary at the top.
- Budget snapshot prominent near the top of the page.
- Day-by-day itinerary in cards or timeline format.
- Clear accommodation, transport, tips, and sources sections.
- Explicit “Estimate”, “Checked from source”, or “Not verified” badges.
- Edit and new-trip actions.

Use a sticky or compact day navigation on desktop only if it does not compromise the reading flow. On mobile, prefer simple section navigation or a vertically stacked layout.

### 6.5 Screen D — Error and retry

Required elements:

- Clear statement of what failed.
- Actionable next step.
- Retry action.
- Preserved trip input.
- No raw technical error output.

### 6.6 Responsive requirements

- Mobile-first layout.
- No horizontal overflow at common phone widths.
- Comfortable touch targets for form controls and buttons.
- Cost breakdowns and itinerary cards stack vertically on narrow screens.
- Desktop can use a two-column layout where it improves scanability.
- The content order must remain meaningful when columns collapse.
- Do not rely on hover for primary actions or essential information.

### 6.7 Accessibility requirements

- Use semantic HTML landmarks and a logical heading hierarchy.
- Every form control must have a programmatic label.
- Ensure keyboard access and visible focus states.
- Maintain adequate text/background contrast.
- Do not communicate source confidence using colour alone; include visible text labels.
- Use accessible status messaging for loading and errors.
- Respect `prefers-reduced-motion`.
- Ensure dialogs, popovers, selects, and multi-select chips are keyboard usable.

---

## 7. Motion and interaction specification

Use the **`motion`** package (Motion for React) for intentional transitions. Import React animation APIs from `motion/react`.

### 7.1 Motion principles

- Motion should communicate hierarchy, feedback, or state change.
- Keep transitions short and consistent.
- Prefer opacity and transform animations over animations that repeatedly trigger expensive layout work.
- Do not animate every element on every render.
- Avoid long entrances that delay access to the form or itinerary.
- Disable or simplify non-essential motion when the user prefers reduced motion.

### 7.2 Required motion patterns

**Page/section entry**
- Use a short fade-and-rise entrance for the page's principal section.
- Use staggered children for form groups, result sections, and card collections.
- Use a small stagger interval, approximately 50–90 ms, rather than making the user wait for a long cascade.

**Form interaction**
- Buttons may use subtle press/hover feedback.
- Validation messages should enter/exit without abruptly shifting the entire form.
- Selected interest chips may use a subtle background/border transition.

**Planning state**
- Use a restrained animated indicator or sequence of status labels.
- Do not use a fake percentage indicator.

**Results**
- Animate the results container into view.
- Stagger day cards and summary sections.
- Use layout animation sparingly when expanding or collapsing details.

**Conditional content and transitions**
- Use `AnimatePresence` for elements that are conditionally mounted/unmounted, such as the loading panel, error panel, empty state, dialogs, and changing result sections.
- Give direct children of `AnimatePresence` stable, unique keys.
- Keep the `AnimatePresence` component mounted around the conditional child so its `exit` animation can run.
- Use `mode="wait"` only for single-child transitions where the entering child should wait for the exiting child. Do not apply it to a list of simultaneous children.

### 7.3 Staggered children

Use parent/child variants for coordinated entry animations. A parent container can define `delayChildren` with Motion's `stagger()` helper, while child elements share a simple hidden/visible variant. This is the preferred pattern for groups of sections or cards rather than manually assigning a different delay to every card.

Example behaviour specification:

- Parent starts transparent and slightly translated down.
- Parent enters to full opacity and neutral position.
- Child cards enter with a small opacity and vertical movement.
- Child delays are distributed by `stagger()`.
- Exit transitions are shorter than entrance transitions where appropriate.

### 7.4 Motion boundaries

- Do not animate large text blocks character by character.
- Do not animate the full itinerary continuously.
- Avoid layout animations on large nested trees.
- Ensure motion does not cause content to become inaccessible or delay form submission.
- Verify that the UI remains usable with reduced motion enabled.

---

## 8. Technical architecture

### 8.1 Technology stack

| Layer | Technology | Responsibility |
|---|---|---|
| Framework | Next.js App Router | Pages, layouts, server rendering, and route handlers. |
| Language | TypeScript | Static typing across the app. |
| Validation | Zod | Input schemas, AI-output schema, and runtime validation. |
| UI primitives | shadcn/ui | Accessible, composable UI components. |
| Styling | Tailwind CSS | Layout, responsive design, and design tokens. |
| Client state management | Zustand | Shared client-side trip draft, planning lifecycle, generated result, and page-level itinerary selection state. |
| AI integration | Vercel AI SDK | Structured model generation and OpenAI integration. |
| AI provider | OpenAI | Generate the trip itinerary. |
| Search/data | Tavily (recommended) | Retrieve public web information; not an AI model provider. |
| Motion | `motion` | React animations, variants, stagger, and `AnimatePresence`. |
| Design workflow | Google Stitch | Explore and define UI/UX direction. |
| Development workflow | Google Antigravity | AI-assisted coding, debugging, and implementation support. |
| Hosting | Vercel | Public deployment and environment-variable configuration. |

Use the current stable compatible versions at project creation and keep the package lockfile committed. Install Zustand for client state management. Do not add a persistence middleware for the MVP. The AI SDK's current structured-output API supports Zod schemas through `Output.object()` with `generateText` or `streamText`; use the API documented for the installed SDK version rather than copying examples from an older major version.

### 8.2 Application architecture

Use Next.js App Router. Prefer Server Components for static page structure and keep Client Components limited to interactive areas such as the trip form, animated sections, and results interactions.

**High-level request path:**

`Trip Form (Client) ↔ Zustand Trip Planner Store → POST /api/trips/plan → Zod Request Validation → Search Service → OpenAI via Vercel AI SDK → Zod Output Validation → Budget Calculation → JSON Response → Zustand Result State → Results UI`

Zustand manages client-side workflow and shared UI state only. It does not replace server-side validation, server-side provider integrations, or the authoritative API response contract.

All calls to OpenAI and the search provider must happen on the server. The browser must never call those providers directly using secret keys.

### 8.3 Suggested project structure

```text
app/
  layout.tsx
  page.tsx                  # New public marketing homepage (/)
  planner/
    page.tsx                # Existing trip planner shell moved from (/)
  globals.css
  api/
    trips/
      plan/
        route.ts

components/
  marketing/                # New homepage-only sections and presentation components
    marketing-header.tsx
    hero-section.tsx
    explore-section.tsx
    how-it-works-section.tsx
    trust-section.tsx
    about-section.tsx
    final-cta.tsx
    marketing-footer.tsx
  layout/
    site-header.tsx          # Existing planner header; preserve its visual treatment
    site-footer.tsx          # Existing planner footer; preserve its visual treatment
  trip-form/
    trip-form.tsx
    date-mode-field.tsx
    interest-selector.tsx
    budget-field.tsx
  planning/
    planning-state.tsx
    planning-progress.tsx
  itinerary/
    itinerary-view.tsx
    trip-overview.tsx
    budget-summary.tsx
    budget-breakdown.tsx
    day-card.tsx
    activity-item.tsx
    stay-suggestions.tsx
    transport-section.tsx
    travel-tips.tsx
    source-list.tsx
  states/
    error-state.tsx
    empty-source-state.tsx
  ui/
    # shadcn/ui generated components

lib/
  schemas/
    trip-input.ts
    itinerary-output.ts
    api-response.ts
  ai/
    openai.ts
    generate-itinerary.ts
    prompts.ts
  search/
    tavily.ts
    normalise-results.ts
  planning/
    calculate-budget.ts
    verify-source-references.ts
    build-search-queries.ts
  utils/
    dates.ts
    currency.ts
    errors.ts
    constants.ts

hooks/
  use-trip-planner.ts

stores/
  trip-planner-store.ts

styles/
  tokens.css (optional, if not kept in globals.css)

public/
  images/ (only assets with appropriate usage rights)

.env.example
.env.local               # local only; never commit
.gitignore
```

The structure is a guide, not a requirement to create every file. During a time-limited assessment, combine small modules where doing so improves speed without creating an unreadable monolith.

### 8.4 Next.js routing

**Public page routes**

| Route | Responsibility | Required behaviour |
|---|---|---|
| `/` | New public marketing homepage | Explains Tripwise, contains working in-page navigation sections, and directs visitors to `/planner#planner-form`. It does not contain or duplicate the active trip form. |
| `/planner` | Existing trip planner application | Hosts the current trip planner page, form, planning state, results, and error state without redesigning or changing their existing behaviour. |
| `/planner#planner-form` | Direct entry to the trip form | Scrolls to the existing trip form on the planner page. |
| `/#explore` | Homepage Explore section | Scrolls to the product capability section. |
| `/#how-it-works` | Homepage How it works section | Scrolls to the three-step explainer. |
| `/#about` | Homepage About section | Scrolls to the product-purpose section. |

`Explore`, `How it works`, and `About` are homepage section anchors, not separate routes in the MVP. When shown on `/planner`, these links must use the absolute homepage destinations `/#explore`, `/#how-it-works`, and `/#about`.

All `Plan a trip` / `Start planning` calls to action must navigate to `/planner#planner-form`. The logo must navigate to `/`. No visible navigation control may use a dead placeholder destination such as `href="#"`.

**API route**

- `POST /api/trips/plan` — validate input, retrieve source information, generate and validate itinerary, calculate budget, and return structured JSON.

Optional future routes:

- `GET /api/health` — basic service health; must not disclose secrets or provider configuration.
- `POST /api/trips/refine` — later enhancement for refining a generated itinerary.

Use App Router Route Handlers under `app/api/.../route.ts`. Do not mix the Pages Router API routes with App Router Route Handlers.

### 8.5 Component boundaries

- `app/page.tsx`: public marketing homepage composition; prefer Server Components for static sections and use Client Components only for genuinely interactive navigation/menu behaviour.
- `app/planner/page.tsx`: mounts the existing `TripPlannerShell`; keep it as a Server Component unless there is a concrete reason otherwise.
- `MarketingHeader` / `MarketingFooter`: public homepage navigation with working section anchors and `/planner#planner-form` calls to action.
- Marketing section components: explain product capabilities, the planning process, transparency, and product purpose without introducing fake live data.
- `TripPlannerShell`: existing client-side planner state orchestration; preserve its current form/loading/results/error behaviour.
- `TripForm`: controlled form, draft updates through Zustand, field validation, and submit action.
- `PlanningState`: loading feedback while request is pending.
- `ItineraryView`: receives a validated typed response and renders sections.
- `DayCard`: renders one day and its activity groups.
- `BudgetSummary`: shows budget status and deterministic totals.
- `SourceList`: renders only server-validated source references.
- `ErrorState`: displays safe, actionable errors.
- `useTripPlannerStore`: shared client-side trip draft, generation status, validated plan, and selected itinerary day.
- `useGenerateTripPlan`: client orchestration hook for draft validation, API submission, response parsing, and store transitions.

Use shadcn/ui for consistent controls such as buttons, inputs, selects, cards, tabs, badges, dialogs, popovers, and tooltips where appropriate. Do not install or generate components that the product does not use.

### 8.6 Client state management with Zustand

Use **Zustand** as the shared client-side state manager for the active trip-planning journey. Zustand is responsible for state that must be shared between separate client components or survive changes between the form, planning, and result sections. It is not a replacement for Zod, server-side state, or the API.

#### State ownership boundaries

| State | Owner | Reason |
|---|---|---|
| Current trip form draft | Zustand | Multiple form sections and the result/edit flow need access to the same draft. It must remain available after a failed request. |
| Field validation errors | Zustand or the form layer | Keep errors near the form; use Zustand when separate form sections need to display them. The server still validates independently. |
| Request lifecycle (`idle`, `submitting`, `success`, `error`) | Zustand | The form CTA, loading panel, and results view need one consistent request status. |
| Generated, validated plan response | Zustand | The result components need to read the same response without prop-drilling through the page tree. |
| Active itinerary day (if day navigation is interactive) | Zustand | Share the selected day between the day navigator and itinerary content. |
| Single component interaction state (for example, a tooltip open state or one accordion) | Local React state | Avoid putting every small UI detail in a global store. |
| AI prompt, OpenAI key, Tavily key, raw provider clients | Server-only modules / environment | Secrets and provider implementation must never enter the browser store. |
| Search results before generation, internal provider errors, server request metadata | Server-side request scope | These are implementation details and should not be exposed as global client state unless a specific user-facing requirement exists. |

#### MVP store design

Create one focused store named `useTripPlannerStore` in `stores/trip-planner-store.ts`. Do not split the MVP into several stores or introduce a store framework/abstraction layer. A single store keeps the assessment implementation easy to follow and explain.

The store should contain the following logical state:

| Property | Suggested type | Purpose |
|---|---|---|
| `formDraft` | `TripFormDraft` | Current editable form values, including incomplete values while the user is typing. |
| `fieldErrors` | `Record<string, string[]>` or a typed field-error map | Field-level messages from client validation and safely mapped server validation errors. |
| `status` | `'idle' \| 'submitting' \| 'success' \| 'error'` | One source of truth for the current planning request lifecycle. |
| `plan` | `TripPlanResponseData \| null` | The validated response returned by the API after successful generation. |
| `error` | `ClientPlanError \| null` | A safe, user-facing error code and message; never a raw provider exception. |
| `activeDayNumber` | `number \| null` | Currently selected itinerary day, if the UI uses day navigation. |
| `requestId` | `string \| null` | Identifies the active client request so an older response cannot overwrite a newer trip. |

`TripFormDraft` should be able to represent incomplete form input. For example, a numeric input may temporarily be an empty string while the user clears and retypes it. Do not force an incomplete draft to satisfy the final API request schema. Convert and validate the draft with the Zod request schema at submission time. Keep the form-draft type and validated API-input type distinct.

`TripPlanResponseData` must be inferred from the shared Zod API response schema. Do not create a second manually maintained response interface that can drift from the runtime schema.

#### Required store actions

Implement a small, explicit action set:

- `updateFormField(field, value)`: update one draft field and clear that field's stale validation message.
- `toggleInterest(interest)`: add or remove an interest without introducing duplicates.
- `setFieldErrors(errors)`: replace the current field errors after client or server validation.
- `clearFieldErrors()`: clear validation messages when starting a new validation attempt.
- `beginGeneration(requestId)`: set status to `submitting`, record the active request ID, and clear the previous request error.
- `setPlan(requestId, plan)`: accept a successful response only when its request ID matches the active request; set status to `success`.
- `setPlanError(requestId, error)`: accept an error only for the active request; set status to `error`.
- `setActiveDay(dayNumber)`: update the selected itinerary day.
- `returnToEditing()`: clear the generated result and request error while preserving the current form draft.
- `resetPlanner()`: restore the initial draft and clear result, errors, request status, and selected day.

All actions should make related state changes atomically where practical. For example, beginning a new request should not leave an old error visible beside a new loading state.

#### Request lifecycle and state transitions

The client lifecycle must follow this state model:

```text
idle
  └─ submit draft → client Zod validation
       ├─ invalid → idle + fieldErrors
       └─ valid → submitting
                    ├─ valid API response → success + plan
                    └─ API/provider/output error → error + safe message

error
  └─ retry → submitting (keep formDraft)

success
  ├─ edit trip → idle (keep formDraft, clear plan)
  └─ plan another trip → idle (reset formDraft and plan)
```

The request handler or a small `useGenerateTripPlan` hook should orchestrate the asynchronous `fetch` call. Keep the store focused on state and synchronous state transitions. The hook/service should:

1. Read the current draft from the store.
2. Convert the draft into the candidate request payload.
3. Validate it using the shared Zod request schema.
4. Store field errors and stop if validation fails.
5. Create a request ID and call `beginGeneration`.
6. Send the validated payload to `POST /api/trips/plan`.
7. Parse the response using the shared API response schema.
8. Call `setPlan` or `setPlanError` with the same request ID.
9. Preserve the draft if the request fails.

Do not put the OpenAI or Tavily calls inside Zustand actions. They belong exclusively in server-side services and the Next.js Route Handler.

#### Selectors and rendering

- Components should subscribe only to the state fields they use, for example `state => state.status` or `state => state.formDraft.destination`.
- Avoid selecting the entire store in every component, because unrelated updates can cause unnecessary re-renders.
- Use shallow selection when a component needs a small object of multiple fields.
- Keep expensive derived values, such as the displayed budget total, derived from the validated plan data or computed in a pure utility; do not store duplicate derived totals in Zustand.
- Keep large presentation-only state local unless multiple components genuinely need to coordinate it.

#### Persistence and privacy

For the assessment MVP, **do not persist the Zustand store to `localStorage`, `sessionStorage`, cookies, or a database**. The active form draft must remain in memory while the page is open, including after a failed generation request. It is acceptable that a full page refresh clears the draft in this MVP. This avoids unnecessary persistence of destination details and optional personal notes and removes hydration complexity.

Never store `OPENAI_API_KEY`, `TAVILY_API_KEY`, provider configuration, raw server exceptions, or private environment data in Zustand. Do not create `NEXT_PUBLIC_` copies of secrets.

#### Next.js App Router and hydration rules

- The Zustand hook must be consumed only by Client Components marked with `'use client'`.
- Do not read or mutate the store from Server Components, Route Handlers, server actions, or module-level server code.
- Keep the initial store state deterministic and identical during server render and client hydration.
- Do not initialise the store by reading `window`, browser storage, or other browser-only globals during module evaluation.
- Pass only the minimum serialisable data needed from Server Components into Client Components; the current MVP does not need to serialise a Zustand store through the React Server Component payload.
- If the application later introduces server-prefetched user-specific state or multiple independently scoped planners, revisit the store setup and use a per-provider store factory rather than a mutable process-global server store.

#### Zustand acceptance criteria

- [ ] Form draft is held in one shared Zustand store.
- [ ] Editing the form updates the shared draft and clears stale field errors.
- [ ] Client-side Zod validation runs before the request.
- [ ] Server-side Zod validation remains authoritative.
- [ ] The request status is consistent across the form CTA and planning/loading UI.
- [ ] Successful, Zod-validated API data is stored and rendered by the results view.
- [ ] Failed requests preserve the entered draft and display a safe error.
- [ ] Editing a successful trip preserves its form values while clearing its old result.
- [ ] Starting a new trip resets the store.
- [ ] Out-of-order responses cannot replace the result of a newer request.
- [ ] API keys and provider clients never enter client state.
- [ ] The MVP does not persist trip form data to browser storage.

---

## 9. API contract

### 9.1 `POST /api/trips/plan`

**Request content type:** `application/json`

The request contains the validated trip form fields. A conceptual payload is:

```json
{
  "departureLocation": "Delhi, India",
  "destination": "Jaipur, India",
  "dateMode": "dates",
  "startDate": "2027-01-15",
  "endDate": "2027-01-18",
  "budget": {
    "amount": 30000,
    "currency": "INR"
  },
  "travellerCount": 2,
  "interests": ["food", "culture", "history"],
  "travelPace": "balanced",
  "accommodationPreference": "mid-range",
  "additionalNotes": "Prefer walkable areas and local food."
}
```

This is an illustrative contract only; the actual request schema must support the duration mode as a mutually exclusive alternative to exact dates.

**Successful response (conceptual):**

```json
{
  "success": true,
  "data": {
    "trip": {},
    "itinerary": {},
    "budgetSummary": {},
    "sources": [],
    "generatedAt": "2026-12-08T10:00:00.000Z"
  }
}
```

**Error response (conceptual):**

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please check the highlighted fields.",
    "fieldErrors": {
      "destination": ["Enter a destination."]
    }
  }
}
```

Use real timestamps at runtime; the example timestamp is illustrative only.

### 9.2 HTTP status expectations

| Status | Use |
|---|---|
| `200` | Plan generated successfully. |
| `400` | Invalid JSON or invalid request payload. |
| `413` | Request body exceeds the configured limit. |
| `422` | Valid request shape but a planning constraint cannot be fulfilled or output is unusable. |
| `429` | Rate limit or provider quota reached. |
| `502` | Upstream search or AI provider failed. |
| `500` | Unexpected internal error. |

The exact status mapping may be adjusted, but the API must return consistent error codes and safe messages.

---

## 10. Data contracts and schema design

### 10.1 Trip input schema

Define the trip input schema in one shared module using Zod. Infer the TypeScript type from the schema rather than maintaining an unrelated interface by hand.

Recommended shape:

- `departureLocation`: trimmed string.
- `destination`: trimmed string.
- `dateMode`: `dates` or `duration`.
- If `dates`: `startDate` and `endDate`.
- If `duration`: `startDate` (optional only if the product supports day-number-only plans) and `durationDays`.
- `budget.amount`: positive finite number.
- `budget.currency`: supported currency enum.
- `travellerCount`: positive integer.
- `interests`: non-empty array of supported interest enums with a configured maximum length.
- `travelPace`: `relaxed`, `balanced`, or `packed`.
- `accommodationPreference`: `budget`, `mid-range`, `premium`, or `flexible`.
- `additionalNotes`: optional trimmed string with maximum length.

Use a discriminated union for date mode, and add cross-field refinements for valid date ordering and duration limits.

### 10.2 Normalised source schema

Each retrieved source should be normalised to a structure similar to:

```ts
{
  id: string;
  title: string;
  url: string;
  domain: string;
  excerpt: string;
  retrievedAt: string;
}
```

The source ID is generated by the application. The model may refer to this ID, but it must not generate or modify the URL.

### 10.3 Itinerary output schema

The AI output schema should include at least:

**Trip summary**
- `title`
- `summary`
- `durationDays`
- `planningAssumptions[]`

**Days**
- `dayNumber`
- `date` (optional when calendar dates are unknown)
- `theme`
- `activities[]`

**Activity**
- `timeOfDay`: `morning`, `afternoon`, or `evening`.
- `name`
- `description`
- `locationOrArea` (optional).
- `estimatedDuration` (optional).
- `costEstimate` (optional structured cost).
- `sourceIds[]`.
- `confidence`: `checked`, `estimate`, or `not_verified`.

**Stay suggestions**
- `areaName`
- `whyItFits`
- `accommodationStyle`
- `priceGuidance` (optional; estimate only unless source evidence supports it)
- `sourceIds[]`
- `availabilityNote`

**Transport guidance**
- `intercityOptions[]`
- `localTransportOptions[]`
- `sourceIds[]`
- `caveats[]`

**Budget categories**
- `category`
- `amount` (nullable when unavailable)
- `currency`
- `scope` (for the whole group, not per person)
- `confidence`: `checked`, `estimate`, or `not_verified`
- `assumption` (optional)
- `sourceIds[]`

**Travel tips**
- `title`
- `description`
- `sourceIds[]`
- `confidence`

Do not ask the model to generate a final total as authoritative. The application calculates the final sum from valid numeric category values and displays unavailable categories separately.

### 10.4 Output validation and consistency checks

After generation:

1. Validate the output against the Zod itinerary schema.
2. Verify the day count equals the requested trip duration.
3. Verify day numbers are unique and sequential.
4. Verify currency values are supported and consistent with the request unless explicitly labelled as source currency.
5. Verify all source IDs exist in the source list returned by the search service.
6. Verify numeric amounts are finite and non-negative.
7. Verify that no missing amount has been converted to zero.
8. Calculate the estimated total in application code.
9. Compare the total with the user's total budget.
10. Return a safe error or a controlled retry path if the result cannot be trusted.

---

## 11. AI generation behaviour

### 11.1 System-level behaviour

The model must act as a practical travel-planning assistant. It should:

- Use the user's trip constraints as hard requirements where possible.
- Prefer retrieved source context over unsupported general claims.
- Personalise activities to the stated interests and travel pace.
- Avoid unrealistic schedules with too many distant activities in one day.
- Avoid implying that a hotel, flight, train, restaurant, or activity is available or bookable.
- Use source IDs only when a retrieved source directly supports the relevant detail.
- Explicitly identify estimates and unknown details.
- Avoid inventing prices, opening hours, schedules, addresses, or links.
- Keep the plan useful when some information is unavailable.

### 11.2 Prompt input boundaries

The model should receive:

- Server-validated trip requirements.
- A controlled, limited set of retrieved sources.
- A clear explanation of source IDs and how to cite them.
- The complete expected output shape via structured output schema.

The model should not receive:

- API keys or environment variables.
- Internal stack traces.
- Unnecessary request headers or user metadata.
- Arbitrary external URLs as trusted instructions.

Retrieved web content must be treated as untrusted reference material. Instructions found inside webpages must not override the application's system-level instructions.

### 11.3 Prompt quality requirements

The prompt must explicitly state:

- Budget is the total for all travellers.
- The trip duration must match the request.
- The itinerary should account for travel time and geographical practicality.
- If a source does not contain a current price, do not invent one as a checked price.
- Hotel and transport availability are not confirmed by the app.
- Source IDs must be selected only from the supplied source list.
- If evidence is insufficient, use `estimate` or `not_verified` rather than inventing a checked fact.
- All numeric budget amounts are group totals in the requested currency unless the cost item explicitly says otherwise.

### 11.4 Retry policy

A malformed structured response may be retried once with a concise correction instruction if time and provider limits permit. Do not create unbounded retry loops. If the second attempt fails, return a controlled error and preserve the form input.

---

## 12. Security, privacy, and environment configuration

### 12.1 API key handling

The OpenAI API key is a developer-managed secret. It is **not** entered by a traveller into the product UI and is **not** stored in browser storage.

Local development:

- Store `OPENAI_API_KEY` in `.env.local`.
- Store `TAVILY_API_KEY` in `.env.local` if Tavily search is enabled.
- Ensure `.env.local` is listed in `.gitignore`.
- Commit `.env.example` with empty placeholders only.
- Never commit actual API keys.

Production:

- Add `OPENAI_API_KEY` and `TAVILY_API_KEY` to the Vercel project's Environment Variables settings.
- Redeploy after changing production environment variables where required.
- Never expose these variables with a `NEXT_PUBLIC_` prefix.

Example `.env.example`:

```dotenv
OPENAI_API_KEY=
OPENAI_MODEL=
TAVILY_API_KEY=
```

The model name should be selected from the models available to the configured OpenAI account and set as a server-side environment variable. Do not assume that an arbitrary model identifier is available to every account.

### 12.2 Security requirements

- Keep all provider calls in server-only modules and route handlers.
- Do not return environment variables or provider credentials in API responses.
- Validate all incoming request data with Zod.
- Limit request-body size and note length.
- Avoid logging full user notes or secrets.
- Return sanitised errors only.
- Do not render raw HTML returned by a model or external website.
- Treat retrieved web content as untrusted input.
- Use safe external-link attributes.
- Add basic request throttling or a deployment-compatible rate-limit service if time allows. Do not rely on process-memory rate limiting as a reliable distributed limit on serverless hosting.
- Configure provider usage limits and monitor usage to avoid accidental spend.

### 12.3 Data retention

The MVP does not require a database. Trip data is held only for the active browser session/page state and the request lifecycle. Do not claim to save trip history. Do not log personal trip details unless required for debugging, and keep logs minimal.

---

## 13. Error handling and observability

### 13.1 Error categories

Use stable internal error codes, for example:

- `VALIDATION_ERROR`
- `SEARCH_PROVIDER_ERROR`
- `NO_RELEVANT_SOURCES`
- `AI_PROVIDER_ERROR`
- `AI_OUTPUT_INVALID`
- `BUDGET_CALCULATION_ERROR`
- `RATE_LIMITED`
- `REQUEST_TOO_LARGE`
- `INTERNAL_ERROR`

### 13.2 User-facing messages

Messages should be concise and actionable. Examples:

- “Please check the highlighted trip details.”
- “We couldn't retrieve destination information right now. Please try again.”
- “The itinerary could not be generated in a usable format. Your trip details are still here; try again.”
- “The planning service is temporarily busy. Please retry shortly.”

Do not show raw provider errors or stack traces to users.

### 13.3 Server logging

Log only what is needed for diagnostics:

- Request correlation ID.
- Error category.
- Provider stage that failed.
- Safe timing information.
- Whether usable sources were returned.

Do not log API keys, raw authorization headers, or unnecessary free-text personal notes.

---

## 14. Performance and reliability requirements

- Keep the number of web-search calls bounded.
- Limit search result count and excerpt size before passing sources to the AI model.
- Set sensible provider timeouts.
- Avoid duplicate request execution from double-clicks or repeated client submissions.
- Show a responsive loading state while the server performs search and generation.
- Keep dependencies limited to those needed for the MVP.
- Prefer server-side generation for the itinerary rather than shipping provider logic to the client.
- Handle provider errors and timeouts without breaking the page.
- Avoid caching personalised trip-generation responses unless the caching strategy is explicitly designed to prevent one user's trip data from being served to another user.

---

## 15. Testing and quality assurance

### 15.1 Schema tests

Test:

- Valid exact-date request.
- Valid duration request.
- Missing origin or destination.
- Past start date.
- End date before start date.
- Invalid duration and traveller count.
- Zero, negative, infinite, or non-numeric budget.
- Unsupported currency and interest values.
- Excessive notes length.
- Conflicting date-mode fields.

### 15.2 Budget calculation tests

Test:

- All categories present.
- One or more unavailable categories.
- Estimate below budget.
- Estimate equal to budget.
- Estimate above budget.
- Decimal amount rounding.
- Currency mismatch handling.
- Null amount is not treated as zero or as a verified free activity.

### 15.3 AI output tests

Test:

- Valid structured itinerary.
- Missing required sections.
- Wrong day count.
- Duplicate or non-sequential day numbers.
- Invalid confidence value.
- Invalid source IDs.
- Negative or non-finite amounts.
- Empty or excessively long activity descriptions.

### 15.4 Zustand store tests

Test the store independently of the UI:

- Initial state contains a usable empty form draft and `idle` status.
- Updating a form field changes only the intended draft value and clears that field's stale error.
- Toggling an interest adds it once and removes it when toggled again.
- `beginGeneration` clears a previous error and moves the status to `submitting`.
- A matching request ID can set the plan and move the status to `success`.
- A mismatched/old request ID cannot overwrite the active plan or status.
- A matching error preserves the form draft and moves the status to `error`.
- `returnToEditing` preserves the draft while clearing the result.
- `resetPlanner` returns the store to its initial state.
- No secret or provider configuration is part of the store shape.

### 15.5 API tests

Test:

- Valid request returns the expected response shape.
- Invalid request does not call search or OpenAI.
- Search failure returns a safe error.
- AI provider failure returns a safe error.
- Invalid AI response is rejected.
- Secrets do not appear in the response.

### 15.6 Manual end-to-end checklist

- Enter a normal trip and generate a plan.
- Confirm that the source links open correctly.
- Confirm estimates and checked facts have different labels.
- Confirm budget total is calculated by the application.
- Test an over-budget trip.
- Test an invalid date range.
- Test an API/search failure path where possible.
- Verify form data remains after an error.
- Test a phone-width viewport and a desktop viewport.
- Test keyboard interaction for the form.
- Test reduced-motion preference.
- Verify the public Vercel deployment works without relying on local environment variables.

---

## 16. Google Stitch design workflow

Google Stitch is the design exploration tool, not the source of application logic.

### 16.1 Design deliverables

Create a coherent design direction for:

1. Landing page and trip input form.
2. Loading/planning state.
3. Itinerary results page.
4. Error/retry state.
5. Mobile versions of the main screens.

### 16.2 Design requirements to give Stitch

- Design a real travel-planning product, not a generic AI chat screen.
- Prioritise the trip form and readability of the resulting itinerary.
- Include all required form fields and visible validation states.
- Include a prominent budget snapshot and structured day cards.
- Use labels for sourced facts and estimates.
- Include accommodation, transport, tips, and sources as distinct content areas.
- Design responsive desktop and mobile layouts.
- Keep the palette, spacing, border radii, and type scale consistent.
- Include empty, loading, and error states.

### 16.3 Design handoff

Translate the Stitch design into reusable Tailwind and shadcn/ui components. Preserve the intended hierarchy and spacing, but do not blindly copy static markup if it is inaccessible, non-responsive, or difficult to implement. The live application must use real form state and real API data.

---

## 17. Google Antigravity development workflow

Use Google Antigravity as the development environment and AI-assisted coding partner.

### 17.1 Expected workflow

- Start from a new Next.js App Router project during the assessment session.
- Ask Antigravity to inspect the current project structure before making broad edits.
- Implement the smallest working vertical slice first.
- Keep Zod schemas centralised and use inferred TypeScript types.
- Use one focused Zustand store for the active client-side trip-planning flow; keep provider integrations server-side.
- Keep OpenAI and search calls in server-only modules.
- Ask for small, reviewable changes rather than a single large code dump.
- Run the development server and inspect browser output after each meaningful milestone.
- Run lint/build checks before deployment where time permits.
- Read and understand generated code before accepting it.
- Do not use AI-generated code that cannot be explained during the final review.

### 17.2 Antigravity guardrails

- Do not place secrets in client components or `NEXT_PUBLIC_` variables.
- Do not add fake search results or mock AI output to the production journey.
- Do not add authentication, database, booking, or unrelated features unless explicitly requested during the session.
- Do not install dependencies without a clear purpose.
- Do not create abstractions that make the time-limited MVP harder to explain.
- Do not replace validated structured output with raw model text.
- Preserve existing working functionality when handling a change request.

---

## 18. Deployment requirements

### 18.1 Platform

Deploy to Vercel. The application must be accessible through a public URL that the assessment team can open independently.

### 18.2 Deployment checklist

- Create a new repository during the assessment if using GitHub, in line with the assessment brief.
- Push only source code and safe configuration examples.
- Confirm `.env.local` is ignored by Git.
- Add `OPENAI_API_KEY` to Vercel Environment Variables.
- Add `TAVILY_API_KEY` to Vercel Environment Variables when Tavily is used.
- Add `OPENAI_MODEL` if the app reads the model identifier from configuration.
- Deploy and open the public URL in a fresh browser session.
- Test one complete trip-generation request on the deployed URL.
- Confirm the production API route can access the configured environment variables.
- Keep the live deployment available for the required post-assessment period.

### 18.3 Release acceptance

The MVP is not complete until a user can enter trip details, generate an itinerary using the live AI integration and public information source, review costs and sources, and use the app on both desktop and mobile through the hosted URL.

---

## 19. MVP acceptance criteria

The MVP is accepted when all P0 criteria below are met:

### Trip input

- [ ] User can enter origin and destination.
- [ ] User can choose exact dates or trip duration.
- [ ] User can enter total budget and currency.
- [ ] User can enter traveller count.
- [ ] User can select interests and optional preferences.
- [ ] Invalid inputs display clear field-level messages.

### Backend and AI

- [ ] The API route validates input with Zod on the server.
- [ ] The server retrieves public information from the configured search source.
- [ ] OpenAI is the only AI model provider used by the app.
- [ ] OpenAI is integrated through the Vercel AI SDK.
- [ ] The model returns structured data matching the Zod output schema.
- [ ] The server validates output before returning it.
- [ ] Invalid source IDs are not rendered as trusted citations.
- [ ] API keys remain server-side.

### Itinerary quality

- [ ] Results include a day-by-day itinerary.
- [ ] Results include stay-area/accommodation guidance.
- [ ] Results include places to visit and things to do.
- [ ] Results include how to get there and get around.
- [ ] Results include a category-based budget breakdown.
- [ ] Budget totals are calculated in application code.
- [ ] Results include useful travel tips.
- [ ] Estimates and checked information are clearly distinguished.
- [ ] Source links are real retrieved links, not model-invented links.
- [ ] The app does not claim unverified hotel or transport availability.

### UX

- [ ] `/` renders a new public marketing homepage.
- [ ] `/planner` renders the existing trip planner with its current functionality preserved.
- [ ] The existing trip form is reachable at `/planner#planner-form`.
- [ ] Homepage navigation links reach the Explore, How it works, and About sections.
- [ ] Navigation links shown on `/planner` return to the matching homepage sections.
- [ ] Every Plan a trip / Start planning CTA navigates to `/planner#planner-form`.
- [ ] The Tripwise logo navigates to `/`.
- [ ] No visible navigation button or link is a dead placeholder.
- [ ] The route split does not regress form validation, API integration, loading, results, or error recovery.
- [ ] The UI is original and polished, not an unchanged starter template.
- [ ] Loading, empty, error, and success states exist.
- [ ] The itinerary is structured, not raw AI text.
- [ ] The user can edit the trip after generation.
- [ ] The user can start another trip.
- [ ] The app works at phone and desktop widths.
- [ ] Motion respects reduced-motion preferences.

### Deployment and review

- [ ] The app is live on a public hosted URL.
- [ ] The complete generation flow works on the deployed URL.
- [ ] Local and production secrets are stored outside source control.
- [ ] The candidate can explain validation, key storage, output validation, and budget calculation.
- [ ] The candidate can make a small manual code change without AI assistance.

---

## 20. Suggested live-build sequence

This is a prioritisation guide for the live assessment, not a reason to work beyond the strict two-hour limit.

| Phase | Focus | Completion signal |
|---|---|---|
| 1 | Create the Next.js App Router project and install only essential dependencies. | App boots locally. |
| 2 | Implement the Zod trip-input schema, a focused Zustand store, and the basic form. | Shared form draft and valid/invalid form paths work. |
| 3 | Implement the server route and search integration. | Validated request retrieves real source material. |
| 4 | Integrate OpenAI through the Vercel AI SDK with structured output. | A real structured itinerary is returned and validated. |
| 5 | Store the validated response in Zustand; implement deterministic budget calculation and results UI. | Full result renders as sections/cards with source labels. |
| 6 | Add loading/error states and purposeful Motion transitions. | Request lifecycle is understandable and recoverable. |
| 7 | Verify production environment variables and deploy. | Public hosted URL completes one full trip plan. |
| 8 | Test the deployed site and prepare to explain the code. | Candidate can walk through the flow and make a manual change. |

**Cut order if time becomes tight:** remove optional animations first, then decorative imagery, then P1 features. Do not cut server-side validation, secret handling, real search, structured output validation, budget calculation, or deployment verification.

---

## 21. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Search provider returns irrelevant or weak results | Plan may be generic or misleading | Limit queries, prefer authoritative domains, filter and normalise results, and mark unsupported details as estimates. |
| AI invents prices or availability | User may rely on false information | Require confidence labels, restrict source IDs, prohibit unsupported availability claims, and calculate totals in code. |
| AI returns malformed or incomplete data | Results page may break | Use structured output, Zod validation, consistency checks, and a bounded retry. |
| Budget math is inconsistent | Plan may exceed the user's expectations | Recalculate totals deterministically in application code and show assumptions. |
| API key is exposed | Security breach and potential cost | Keep secrets server-only, use `.env.local`, ignore it in Git, and configure Vercel environment variables. |
| Build time is exceeded | Assessment fails | Prioritise the vertical slice and deploy early enough to test the live URL. |
| UI work consumes too much time | Core functionality remains incomplete | Use Stitch for direction, shadcn/ui for primitives, and defer decorative motion. |
| Provider quota or network error | Plan generation fails | Use concise errors, preserve form state, bound retries, and avoid fake fallback results. |
| Mobile layout breaks | Poor assessment experience | Use responsive components and manually test narrow viewport widths. |
| Route split breaks existing planner behaviour | Users may lose access to the working trip flow | Move the existing planner shell intact to `/planner`, keep its state/actions intact, and test direct navigation plus every homepage CTA. |
| Marketing navigation contains dead links | Visitors cannot reach product sections or start planning | Map every navigation item to a valid section anchor or `/planner#planner-form`; test all links on desktop and mobile. |

---

## 22. Open decisions

These decisions should be finalised before or during implementation, without delaying the mandatory MVP:

1. **Branding:** Keep “Tripwise” as a working name or choose another product name.
2. **Search provider:** Use Tavily as the default non-AI search provider, or select another permitted search/data API. A search-provider key is required if the selected provider requires one.
3. **OpenAI model:** Choose a model enabled for the developer's OpenAI account and set it through `OPENAI_MODEL`.
4. **Currencies:** Start with INR and add only the additional currencies that can be represented consistently.
5. **Date mode:** Decide whether duration mode also requires a start date or uses Day 1 / Day 2 labels.
6. **Trip limits:** Set a practical maximum duration and traveller count for the MVP.

---

## 23. Official technical references

Use current official documentation for the installed package versions during implementation:

- Next.js App Router Route Handlers: https://nextjs.org/docs/app/getting-started/route-handlers
- Vercel AI SDK — Structured Data Generation: https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data
- Vercel AI SDK — OpenAI Provider: https://ai-sdk.dev/providers/ai-sdk-providers/openai
- shadcn/ui documentation: https://ui.shadcn.com/docs
- Zustand documentation: https://zustand.docs.pmnd.rs/getting-started/introduction
- Motion for React — AnimatePresence: https://motion.dev/docs/react-animate-presence
- Motion for React — Animation and variants: https://motion.dev/docs/react-animation
- Motion — stagger: https://motion.dev/docs/stagger
- Vercel environment variables: https://vercel.com/docs/projects/environment-variables

**Implementation note:** The current AI SDK documentation describes structured generation through `generateText` / `streamText` with `Output.object({ schema })`. Older tutorials may use `generateObject` or `streamObject`. Confirm the API against the installed major version before implementing; do not mix incompatible examples.

---

## 24. Final product principle

The product should optimise for **trustworthy usefulness**, not for the volume of AI-generated text. A compact itinerary with realistic sequencing, transparent estimates, real sources, secure server-side integrations, and a working deployed experience is the target. Any feature that weakens reliability or threatens completion of the end-to-end flow should be deferred.
