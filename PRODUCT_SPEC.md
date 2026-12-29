# SheWorks AI — Updated Product Specification

> **Product:** SheWorks AI — Your Telugu-First Government Livelihood Voice Companion  
> **Core journey:** DISCOVER → MANAGE → GROW  
> **Primary interface:** Natural voice conversations in Telugu, English and Tenglish  
> **Audience:** Rural women entrepreneurs, especially those starting or managing small livelihood businesses in Andhra Pradesh

This document is the working source of truth for the updated product direction. It supersedes the earlier START → RUN → GROW product framing. Implementation must preserve useful existing work while moving toward the capabilities and trust boundaries below.

## 1. Product purpose

SheWorks AI helps rural women discover business opportunities that fit their skills and available budget, understand relevant government livelihood support through verified official information, manage daily business activity through voice, and make informed growth decisions.

It is not merely a general-purpose chatbot, accounting package, or government portal clone. It is a continuous, voice-first livelihood companion that connects business guidance with official service navigation.

## 2. Core principles

1. **Voice first, not voice optional.** Users should be able to complete the main journeys by speaking naturally. Text and visual controls remain useful alternatives and accessible support.
2. **Use the user's language.** Support Telugu, English and Tenglish. The assistant should understand code-switching where the speech provider supports it and respond in the chosen or detected language.
3. **Ask, do not assume.** Ask concise follow-up questions when skills, budget, business details, transaction values, location or service context are missing or ambiguous.
4. **Ground official guidance.** Government scheme and service information must come from a curated, verifiable source record, not unsupported LLM generation.
5. **Keep financial arithmetic deterministic.** JavaScript performs validation, calculations and trend detection. Gemini must never invent, overwrite or silently change financial values.
6. **Remember with consent.** A persistent Business Growth Memory connects the user's profile, plans, confirmed records, government guidance and next steps. Users must be able to understand and control what is saved.
7. **Be transparent about capabilities.** Clearly distinguish information, guidance, external navigation and authorised government transactions.

## 3. Three-stage journey

### DISCOVER — What business can I start?

- Capture skills, interests, available startup budget, location/context and goals.
- Recommend suitable business options based on both skills and budget.
- Explain indicative startup investment and assumptions; do not present estimates as guaranteed costs or profits.
- Where useful, prompt the user to consider local demand and practical constraints.
- Discover potentially relevant government livelihood schemes and services using verified source records.
- Compare user-provided details with published eligibility criteria and explain which conditions appear to match, do not match or remain unknown.
- Provide required-document checklists, official links and step-by-step guidance.
- Save user-approved skills, budget, interests and business plan in Business Growth Memory.

### MANAGE — How is my business doing?

- Record one daily summary per date: date, total sales, money received, total expenses and optional notes.
- Allow natural spoken entry. Example: “Today sales were 1,500 rupees and expenses were 500 rupees.”
- Ask for missing values rather than filling them in.
- Read the extracted values back and save only after user confirmation.
- Validate amounts, date, required fields and duplicate-date constraints.
- Calculate estimated profit as total sales minus total expenses, using deterministic code.
- Keep sales, money received and expenses distinct. Money received is a cash-flow figure, not sales or profit.
- Show simple daily/weekly summaries and chronological history.
- Provide government document checklists, application instructions and reminders relevant to the user's saved journey when appropriate.

### GROW — How can I improve?

- Analyse confirmed business records for sales, expenses and estimated-profit trends.
- Quantify a change before describing it.
- Ask the user about possible reasons instead of assuming why a trend occurred.
- Use the user's answer, business type, original skills/plans and history to produce practical, specific suggestions.
- Track agreed next steps or checkpoints and compare later records to see whether the action may have helped.
- Discover relevant official training, livelihood programmes and support information with source references.
- Do not recommend loans as if approval is likely or guaranteed. Explain verified financing information and readiness/document requirements only when supported by official sources.

## 4. Business Growth Memory

Business Growth Memory is the persistent, user-consented context that connects all stages.

Suggested profile/context fields:
- User profile and preferred language.
- Location at the level needed for relevant service discovery; collect only what is necessary.
- Skills, interests and available budget, with date/source of user confirmation.
- Business type, business name (optional), stage and goals.
- User-approved business ideas and startup plan.
- Confirmed daily summaries and derived metrics.
- Scheme/service records viewed, user-provided eligibility answers, unknown criteria and links.
- Document checklist progress.
- User reminders and agreed next actions.
- Growth questions, user explanations, suggestions shown and follow-up checkpoints.

Keep raw voice recordings only when explicitly needed and consented to; prefer storing the transcript or structured details required for the task. Provide a way to correct or remove saved user data.

## 5. Government information and service navigation

### Level 1 — MVP: verified information hub

Maintain a curated scheme/service knowledge base. Each record should include, as applicable:
- Scheme/service name and description.
- Responsible department/implementing agency.
- Geography and target audience.
- Published eligibility criteria, including conditions and exclusions.
- Required documents.
- Assistance details only where confirmed by the official source.
- Application/service process.
- Official application or information URL.
- Source title and source URL.
- Last checked date, reviewer/verification status and next review date.
- Plain-language explanation and supported languages.

Potential Andhra Pradesh source destinations to investigate and validate:
- AP SERP / Society for Elimination of Rural Poverty for rural livelihood programme context.
- AP SERP Women Entrepreneurs Dashboard for published programme/enterprise context; do not treat it as a citizen eligibility or application API.
- AP Seva for service information and official application destinations.
- Grama/Ward Sachivalayam / GSWS for local service-channel guidance.
- Meekosam for public grievance process information.

Do not assume a portal has a public API simply because it is accessible in a browser. Check the official source and terms before collecting, caching or presenting data. Show the source link and last-verified date to users. If a record is stale or uncertain, say so and direct the user to the official source.

### Eligibility guidance

- Ask only for information required by the published criteria.
- Distinguish “appears to match”, “does not appear to match” and “not enough information”.
- Explain the exact criterion behind the result.
- Never claim to make an official eligibility determination.
- Final eligibility is determined by the responsible authority.

### Level 2 — guided access

- Explain the next steps in simple language.
- Link to official application pages.
- Provide document checklists.
- Identify the relevant service channel or office only when grounded in published official information.
- Save user-controlled reminders and checklist progress.
- For grievance help, explain the relevant official channel and what information the citizen may need.

### Level 3 — future authorised integration

API-based submissions, live application status, verified beneficiary/service records and official notifications are future scope only. Build them only after the department provides an official interface, written authorisation, security requirements and consent framework. Until then, do not imply that SheWorks AI submits applications, sees private records or receives live status updates.

## 6. Voice AI and application architecture

Recommended responsibility split:
- **Sarvam Saaras:** speech-to-text for supported Telugu/English speech input.
- **Sarvam Bulbul:** text-to-speech for spoken replies.
- **Gemini:** contextual conversation, business reasoning, clarification phrasing and suggestions based on compact, grounded context.
- **JavaScript domain layer:** intent/field validation where deterministic, financial calculations, date and duplicate validation, trend calculations, eligibility-rule comparison against structured published criteria.
- **Supabase:** authentication (if required), persistent profiles, consent, daily summaries, business memory, curated scheme data, checklist state and reminders.
- **React + Vite:** frontend, voice interaction states and responsive accessible UI.
- **Backend/server functions:** hold provider API keys, call Sarvam/Gemini securely, enforce authentication/authorization, rate limits and validation.

Efficiency and reliability:
- Never expose API keys in frontend code.
- Transcribe each user recording once.
- Do not call Gemini for arithmetic or simple deterministic field extraction.
- Send only relevant compact context, not the entire user history.
- Synthesize only the final user-facing response.
- Cache stable scheme content with verification metadata; do not cache time-sensitive facts indefinitely.
- Implement timeouts, retries only where safe, quota/rate limits and clear error states.
- Provide a text fallback and deterministic assistance when an AI provider is unavailable.
- Treat provider free tiers as limited; do not promise unlimited or permanently free usage.

## 7. Trust, privacy and safety boundaries

- No false government affiliation, endorsement or privileged access claims.
- No guaranteed scheme eligibility, funding, business success, profits or loan approval.
- No fabricated scheme names, benefit amounts, documents, contacts or application links.
- No fake “application submitted” or “status checked” success states.
- User-entered financial records are self-declared, not audited or government-verified.
- Display calculations and assumptions clearly.
- Ask consent before saving personal profile/memory data; provide correction and deletion controls.
- Use least-privilege database policies and row-level security for user data.
- Avoid collecting sensitive personal data unless strictly necessary for an explicitly supported service journey.
- Keep audit metadata for curated government content: source, checked date and review status.

## 8. MVP build order

1. Establish the updated navigation and core product shell: DISCOVER, MANAGE, GROW, with Voice Assistant prominent.
2. Create the voice interaction foundation: language choice, mic permission, listening/transcribing/thinking/speaking states, transcript, playback controls and text fallback.
3. Implement one end-to-end Telugu/English/Tenglish voice conversation with Sarvam Saaras and Bulbul through secure backend endpoints.
4. Build DISCOVER skill- and budget-based business discovery with clear assumptions and profile persistence.
5. Build the verified government information hub and source-backed scheme retrieval; implement eligibility guidance, document checklist and official-link navigation.
6. Persist Business Growth Memory and user consent/preferences.
7. Connect MANAGE voice entry to validated daily summaries and Supabase persistence; save only after confirmation.
8. Build deterministic trend analysis and GROW follow-up conversation using recorded history.
9. Add reminders, office/service-channel guidance and user-facing source verification metadata.
10. Test end-to-end journeys, privacy rules, Telugu voice quality, failure handling and production build.

## 9. Core demo journey

A woman says in Telugu: “I know tailoring. I have ₹10,000. What business can I start?”

1. SheWorks AI asks relevant clarifying questions and recommends suitable business options based on her skills and budget.
2. It retrieves a relevant verified government livelihood information record, explains published eligibility and documents, shows the source and last-verified date, and links to the official route.
3. It saves her chosen business plan and next steps with consent.
4. Later she records daily sales and expenses by voice. The assistant asks about missing fields, reads the record back and saves only after confirmation.
5. GROW analyses her actual records, asks about a detected change and suggests a practical action based on her answer.

## 10. Explicit non-goals for the MVP

- No SHG-specific workflows or group administration.
- No bank integration, loan underwriting, loan approval prediction or disbursement.
- No automated government application submission or private status lookup without authorised APIs.
- No complex accounting/ERP system.
- No government officer dashboard.
- No unsupported “AI eligibility approval”.
- No invented data presented as live user or government data.
- No dependence on Gemini for arithmetic.

## 11. Definition of a credible MVP

The MVP is credible when a user can:
- Speak a real request in Telugu or English and see an accurate transcript.
- Receive a spoken response and ask a follow-up question.
- Get business suggestions grounded in her entered skills and budget.
- Retrieve at least a small, reviewed set of official scheme/service records with source links and checked dates.
- See transparent eligibility guidance based on published criteria, including unknowns.
- Open the genuine official application/service destination.
- Save and revisit her user-approved business profile and next steps.
- Record a daily business summary by voice, correct it, confirm it and see it persist after refresh.
- View deterministic, correct estimated-profit and trend calculations.
- Receive a growth follow-up that asks before assuming a cause.
- Use a clear text fallback if voice or AI services are unavailable.

**Positioning:** SheWorks AI is a Telugu-first Voice AI livelihood platform that helps rural women discover business opportunities, navigate verified government support, manage daily operations and make informed growth decisions through one connected business companion.


## 12. Voice-first screen and dynamic answer panel

The primary Voice Assistant screen must be clean and calm. The voice agent is the visual focus. The lower content area starts empty and should not display preloaded scheme cards, checklists, reports or unrelated dashboard widgets.

### Initial state
- Show the SheWorks AI identity, language control and prominent voice interaction.
- Provide clear listening, transcribing, thinking, speaking, permission-denied and error states.
- Keep a reserved lower information panel in an empty state with a short invitation such as “Ask about schemes, eligibility, documents or application steps.”
- Do not render example or placeholder scheme results as if they were live data.

### Dynamic panel states
Render only the content relevant to the current user request. The panel may transition between:
1. Empty / awaiting a question.
2. Scheme results.
3. Scheme details and official source.
4. Eligibility assessment.
5. Required-document checklist.
6. Application steps and official destination.
7. Office/service-channel guidance.
8. Saved reminder / next steps.
9. Loading, no-results, stale-source and error states.

The panel should update in response to the conversation without navigating the user away from the voice assistant. Preserve relevant context when the user asks a follow-up question. Avoid showing multiple unrelated panels at once.

### Scheme results
Each scheme card should display only fields present in a verified record:
- Scheme name and department/agency.
- Short purpose / support description.
- Geographic and applicant scope.
- Published eligibility summary.
- Official source link.
- Last-verified date.
- Action to inspect eligibility or documents.

Never create a plausible-looking scheme card from model knowledge alone. If no verified matching record exists, say that no verified match is currently available and offer the relevant official portal/service route.

### Eligibility assessment and automatic prefill
When a user asks whether she may be eligible:
- Resolve the exact scheme and load its structured, published criteria.
- Build a checklist/questionnaire from those criteria, not from a generic template.
- Prefill only facts already present in the user's consented Business Growth Memory and clearly show their provenance (for example: “From your saved profile”, “From your confirmed business record”, or “You told me today”).
- Mark each criterion as **matches**, **does not match**, or **unknown / needs confirmation**. Unknown is not the same as false.
- Let the user review, edit and confirm every prefilled answer. Provide accessible checkboxes or other suitable controls for criteria that are genuinely yes/no; use appropriate inputs for dates, amounts, categories or documents.
- Ask for missing details conversationally by voice and reflect answers in the panel.
- Explain each comparison against the exact published criterion and cite/link the official source.
- Return a cautious result such as “The details you confirmed appear to meet these published conditions”, “One or more conditions may not be met”, or “There is not enough information yet”. Never state that the user is officially eligible or that approval is guaranteed.
- Show remaining unknowns and possible mismatches separately from required documents.

Important data semantics:
- Do not assume business profit equals household income, taxable income, annual turnover, net worth or any official income-certificate value.
- Do not infer age, caste/category, disability, landholding, residence duration, bank status or identity-document possession from unrelated data.
- Financial values may be reused only if the official criterion asks for a matching financial measure and the recorded period/definition is compatible. Explain the source and period, and ask the user to confirm.
- Never silently convert monthly figures to annual figures or sales to income. Perform explicit, labelled conversions only when the official rule supports them.
- User-entered or calculated values are self-reported/derived, not government-verified.

### Document checklist
- Build the checklist from the selected official source's document requirements.
- Distinguish documents the user says she has, documents she still needs, and documents whose requirement is unclear.
- Prefill “have” only from explicit user confirmation or a reliable, consented record that actually establishes possession; a profile field or financial record must not imply possession of a certificate.
- Allow the user to tick, untick and correct items. Save progress only with consent.
- Explain accepted alternatives only when stated by the official source; do not invent substitutes.
- Keep document readiness separate from eligibility.

### Application guidance
- Show ordered steps grounded in the official portal or department instructions.
- Provide the genuine official link as a clear external destination.
- Explain whether the step is online, at a service centre or at an office only when the official source says so.
- Save a user-controlled reminder or next step if requested.
- Do not claim application submission, receipt generation, payment, verification or live status unless an authorised integration actually completes that operation.

### UI and accessibility rules
- Keep the voice agent prominent and the information panel visually secondary.
- Use concise cards and readable Telugu/English/Tenglish content; avoid dense government-language paragraphs.
- Make checklists usable by touch, keyboard and screen reader.
- Announce important panel updates accessibly.
- Do not let the panel cover the mic controls or essential voice status.
- Keep a text-input alternative for noisy environments or denied microphone permission.
- Make the source and last-verified date visible without hiding them behind multiple interactions.

### Acceptance criteria for this feature
- Fresh load shows the clean voice screen and an empty information panel.
- Asking for schemes shows only relevant verified scheme cards and official links.
- Asking about one scheme's eligibility transforms the panel into criteria-specific checks.
- Known profile/business details are visibly prefilled with provenance and can be corrected.
- Unknown details remain unknown until the user answers.
- Eligibility explanation maps each result to a published official criterion and avoids claiming official approval.
- Asking for documents shows a separate, source-grounded checklist.
- Asking how to apply shows ordered steps and the official destination.
- Follow-up questions update the same panel without losing the relevant conversation context.
- If source data is missing, stale or unverified, the UI clearly says so instead of fabricating an answer.
