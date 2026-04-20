# Intent Document – Amendments Log

This document records every feedback comment applied to `summary.md`, showing the original comment, the wording before the change, and the wording after. Line references are against the pre-amendment version of `summary.md`.

---

## Applied Amendments

### A1. Line 27 — Positioning as pricing intelligence platform

**Comment:** Suggest refining positioning here. Rather than a "simple pricing tool," the intent is to position Spectrum as a pricing intelligence and decision-support platform for commercial users (traders, operators, brokers), not just non-experts.

**Before:**
> The Spectrum platform is intended to provide a **simple, user-friendly solution** for estimating bulk freight costs.

**After:**
> The Spectrum platform is intended to provide a **pricing intelligence and decision-support platform** for commercial users (traders, operators, brokers) estimating bulk freight costs.

---

### A2. Line 31 — Remove "non-experts" framing

**Comment:** Recommend revising "non-experts" — target users are typically commercially experienced (traders, operators, brokers). The goal is not simplification for lack of knowledge, but speed, transparency, and decision support for experienced users.

**Before:**
> - Simplify complex freight pricing for non-experts

**After:**
> - Provide speed, transparency, and decision support for commercially experienced users

---

### A3. Line 34 — Lead generation → commercial engagement

**Comment:** Rather than "lead generation," the platform is intended to initiate commercial engagement and transaction flow (e.g. Request Firm Offer).

**Before:**
> - Act as a lead generation and engagement tool

**After:**
> - Initiate commercial engagement and transaction flow (e.g. Request Firm Offer)

---

### A4. Line 38 — Lifecycle platform scope (SRS roadmap)

**Comment:** After "Life cycle" insert "as outlined in the SRS roadmap". Also: add "and, other Services per the road map in the SRS requirements."

**Before:**
> While MVP-1 focuses on pricing, Spectrum is intended as the entry point into a broader chartering lifecycle platform, which will expand to include booking, contract management, and voyage execution in future phases.

**After:**
> While MVP-1 focuses on pricing, Spectrum is intended as the entry point into a broader chartering lifecycle platform, as outlined in the SRS roadmap, which will expand to include booking, contract management, voyage execution, and other services per the roadmap in the SRS requirements in future phases.

---

### A5. Line 58 — Delete "minimal"; pricing opinions wording

**Comments:**
- "minimal" → delete
- "Explore options to reduce costs" → change to "alternative pricing opinions, that explore options to reduce costs"

**Before:**
> - Input minimal shipment details
> - Explore options to reduce costs

**After:**
> - Input shipment details
> - Access alternative pricing opinions, that explore options to reduce costs

---

### A6. Line 59 — Contextual pricing output

**Comment:** Consider expanding this to include contextual pricing output, such as: market range / benchmark comparison, positioning vs market (low / mid / high), confidence level. These elements are important for building trust in the output.

**Before:**
> - Receive an instant price estimate

**After:**
> - Receive an instant price estimate with contextual pricing output, including:
>     - Market range / benchmark comparison
>     - Positioning vs market (low / mid / high)
>     - Confidence level

---

### A7. Line 67 — Indicative pricing vs Firm Offer

**Comment:** Add — Indicative Pricing vs Firm Offer. All pricing generated in MVP-1 is indicative and intended for decision support. Users may request a Firm Offer, which represents: a validated commercial proposal, subject to vetting, terms, and availability. The system should clearly communicate this distinction in both UI and outputs.

**Before:** (no block after the indicative-pricing paragraph)

**After (new block added):**
> **Indicative Pricing vs Firm Offer**
>
> All pricing generated in MVP-1 is indicative and intended for decision support. Users may request a **Firm Offer**, which represents:
>
> - A validated commercial proposal
> - Subject to vetting, terms, and availability
>
> The system should clearly communicate this distinction in both UI and outputs.

---

### A8. Line 74 — Accessorial input option

**Comment:** add "User has option to input accessorial options."

**Before:**
> 2. User inputs key shipment data (minimal required fields)

**After:**
> 2. User inputs key shipment data (required fields). User has option to input accessorial options.

---

### A9. Line 80 — Full freight indication delivery

**Comment:** change to "Full Freight indications is delivered via email or WhatsApp (PDF format) with pricing alternatives and price breakdown."

**Before:**
> 5. Quote is delivered via email or WhatsApp (PDF format)

**After:**
> 5. Full freight indication is delivered via email or WhatsApp (PDF format) with pricing alternatives and price breakdown.

---

### A10. Line 81–85 — Action hierarchy and Quote Lifecycle

**Comments:**
- Recommend clarifying hierarchy of actions. Primary: Request Firm Offer, with feedback as optional/secondary.
- Add Quote Lifecycle (MVP-1): Draft → Generated → Shared → Feedback Received → Firm Offer Requested → Closed/Expired.

**Before:**
> 6. User may:
>     - Accept
>     - Ignore
>     - Provide feedback
>     - Initiate conversation

**After:**
> 6. User may:
>     - Request Firm Offer (primary action — transition from indication to execution)
>     - Save Quote
>     - Share (e.g. WhatsApp / PDF)
>     - Provide feedback
>     - Initiate conversation
>     - Ignore
>
> **Quote Lifecycle (MVP-1)**
>
> Each quote progresses through defined states:
>
> - Draft (input stage)
> - Generated (pricing output created)
> - Shared (sent via WhatsApp / PDF)
> - Feedback Received (optional)
> - Firm Offer Requested (user initiated)
> - Closed / Expired
>
> This lifecycle supports tracking, auditability, and future workflow expansion.

---

### A11. Line 108 — Instant pricing engine scope

**Comment:** add ", with alternative and accessorial pricing options".

**Before:**
> - Instant pricing engine

**After:**
> - Instant pricing engine, with alternative and accessorial pricing options

---

### A12. Line 111 — Request Firm Offer + CRM Light in MVP scope

**Comments:**
- Explicitly include "Request Firm Offer (conversion action)" in MVP scope.
- Add CRM Light reference: lightweight internal record/tracking (customers, quotes, message history, documents).

**Before:**
> - Basic lead capture

**After:**
> - Basic lead capture
> - Request Firm Offer (conversion action) — primary commercial action, even if initially routed via WhatsApp / manual handling
>
> **Records / Tracking (Light CRM Foundations)**
>
> For MVP-1, a lightweight internal record and tracking capability is required, without implementing a full CRM system. The purpose is to allow internal users to review and manage commercial activity generated through the platform.
>
> Minimum requirements:
>
> - Customers / companies
> - Quotes and quote status
> - Message history (email / WhatsApp)
> - Documents and key structured data points
>
> This should live within the main application stack (e.g. relational database + file/object storage) and be accessible through a simple admin/internal review interface for search, filtering, and review.

---

### A13. Line 117 — SRS roadmap alignment on technical scope

**Comment:** insert at the end "The MVP-1 scope is intentionally limited to core pricing functionality, with future modules and capabilities aligned to the broader roadmap defined in the SRS."

**Before:**
> Implementation within MVP-1 will prioritise core functionality, with advanced capabilities introduced incrementally where they provide clear value.

**After:**
> Implementation within MVP-1 will prioritise core functionality, with advanced capabilities introduced incrementally where they provide clear value. The MVP-1 scope is intentionally limited to core pricing functionality, with future modules and capabilities aligned to the broader roadmap defined in the SRS.

---

### A14. Line 140 — PDF quote contents

**Comment:** add "with full terms and conditions, alternative pricing, accessorial add ons (if any) and transparency."

**Before:**
> - Generation of PDF quotes

**After:**
> - Generation of PDF quotes with full terms and conditions, alternative pricing, accessorial add-ons (if any) and transparency

---

### A15. Line 165 — Other voyage costs and risk premium

**Comment:** Need to add "other associated voyage costs." Also need to add risk premium and mark-ups.

**Before:**
> - Weather and voyage risk data
>     - Whether voyage will be possible at all, whether route may need to be changed according to weather

**After:**
> - Weather and voyage risk data
>     - Whether voyage will be possible at all, whether route may need to be changed according to weather
> - Other associated voyage costs
> - Risk premium and mark-ups

---

### A16. Line 189 — Reference data (cargoes, ports)

**Comment:** need a list of cargoes and load and discharge ports.

**Before:** (no such block under Admin Panel)

**After (added after Companies):**
> - Reference data management
>     - List of cargoes
>     - List of load and discharge ports

---

### A17. Line 198 — Cost breakdown + map

**Comment:** need detailed breakdown and sources used. So we can review indications and approve before we offer firm. Human in the loop. Along with routing on a map.

**Before:**
> - Quotation
>     - Cost breakdown
>     - Options provided

**After:**
> - Quotation
>     - Detailed cost breakdown and sources used (to support review of indications before offering firm — human in the loop)
>     - Route displayed on a map
>     - Options provided

---

### A18. Line 204 — Product behaviour rules

**Comment:** Product behaviour rules. (MVP-1) … a quote reference is generated only when pricing output produced; regenerated quotes create new instances; users may revisit via history; quotes may be saved auto/manually; user actions tracked; comms triggered only after explicit user action.

**Before:** (no such block)

**After (added under Mobile Application):**
> **Product Behaviour Rules (MVP-1)**
>
> To ensure consistent system behaviour and avoid ambiguity during development:
>
> - A quote reference is generated only when a pricing output is produced (not when a user starts input)
> - Each regenerated quote (after material changes) creates a new quote instance
> - Users may revisit previously generated quotes via quote history
> - Quotes may be saved automatically and/or manually for later reference
> - User actions (save, share, request offer, feedback) must be tracked
> - Communication (e.g. WhatsApp initiation) is triggered only after explicit user action

---

### A19. Line 207 — Graphics importance

**Comment:** Graphics very important.

**Before:**
> - Visual design/style foundations

**After:**
> - Visual design/style foundations (graphics are a key focus)

---

### A20. Line 222 — MVP-1 Delivery Objective

**Comment:** MVP-1 is intended to be a production-ready mobile application suitable for deployment via the Apple App Store, enabling real users to generate pricing outputs and initiate commercial engagement.

**Before:** (no such block)

**After (added under Mobile Application):**
> **MVP-1 Delivery Objective**
>
> MVP-1 is intended to be a production-ready mobile application suitable for deployment via the Apple App Store, enabling real users to generate pricing outputs and initiate commercial engagement.
>
> The system must meet minimum requirements for:
>
> - Performance and responsiveness
> - Stability and error handling
> - Secure authentication
> - Basic user management
> - Compliant app store submission

---

### A21. Line 223 — In-app notifications

**Comment:** Include light in-app notification capability for system messages and announcements (e.g. "New features coming soon"). Simple banner/message, no full notification system for MVP-1.

**Before:** (no such bullet under Mobile Application)

**After (added to Mobile Application list):**
> - Light in-app notification capability for system messages and announcements (e.g. "New features coming soon", "Check this out"). Implemented as a simple banner or message on login/dashboard — full notification system not required for MVP-1.

---

### A22. Line 254 — Aggregation sources beyond APIs

**Comment:** add ", and PDF documents, excel spread sheets for tariffs and other voyage costs / mark up etc.".

**Before:**
> - Aggregate data from multiple external APIs

**After:**
> - Aggregate data from multiple external APIs, and PDF documents, Excel spreadsheets for tariffs and other voyage costs / mark-up etc.

---

### A23. Line 262 — Other voyage costs in pricing variables

**Comment:** need to add other voyage costs, risk prem, mark up.

**Before:**
> - distance
> - cargo type
> - time (loading/discharge)
> - fuel costs
> - port costs

**After:**
> - distance
> - cargo type
> - time (loading/discharge)
> - fuel costs
> - port costs
> - other voyage costs, risk premium, mark-up

---

### A24. Line 266 — Pricing output units

**Comment:** insert "and dollar per revenue ton, or lumpsum costs, or a percentage of a variable."

**Before:**
> > Time (days) and Volume (tonnage)

**After:**
> > Time (days) and Volume (tonnage), and dollar per revenue ton, or lumpsum costs, or a percentage of a variable

---

### A25. Line 277 — "Commercially useful accuracy"

**Comment:** refining wording to "Commercially useful accuracy over precision". Better reflects intent — outputs should be actionable and trusted.

**Before:**
> - Indicative accuracy over precision

**After:**
> - Commercially useful accuracy over precision

---

### A26. Line 329 — Internal Pricing Review / Audit View

**Comment:** Each generated quote must have an internal review record available for administrative and pricing oversight purposes — full deterministic calculation, inputs/assumptions, data source attribution, timestamps, internal notes.

**Before:** (no such block)

**After (added under Admin Panel list quotes section):**
> - Internal Pricing Review / Audit View
>
>     Each generated quote must have an internal review record available for administrative and pricing oversight purposes.
>
>     Minimum internal review record should include:
>
>     - Full deterministic calculation / cost breakdown
>     - All inputs and assumptions used
>     - Data source attribution (API / manual / defaulted)
>     - Timestamps and internal notes
>
>     This internal view supports pricing validation, dispute review, commercial oversight, future model refinement, and auditability/explainability. This review capability is internal-facing and does not need to be exposed to end users in MVP-1.

---

### A27. Line 425 — Defaults must be communicated

**Comment:** This is good but all defaults and assumptions must be communicated to user.

**Before:**
> - Sensible defaults will be applied
> - Assumptions will be clearly communicated to the user

**After:**
> - Sensible defaults will be applied
> - All defaults and assumptions must be clearly communicated to the user

---

### A28. Line 447 — Explainability extended

**Comment:** Recommend extending explainability to include: market benchmark comparison, pricing position vs market, confidence level.

**Before:**
> - Clear breakdown of cost components
> - Identification of contributing data sources
> - Disclosure of assumptions and defaults

**After:**
> - Clear breakdown of cost components
> - Identification of contributing data sources
> - Disclosure of assumptions and defaults
> - Market benchmark comparison
> - Pricing position vs market
> - Confidence level

---

### A29. Line 454 — Clear next actions

**Comment:** add new bullet point "Clear next actions (e.g. Request Firm Offer)".

**Before:** (last bullet of Design Principles)
> - Speed over completeness (initially)

**After:**
> - Speed over completeness (initially)
> - Clear next actions (e.g. Request Firm Offer)

---

### A30. Line 444 — UX / UI principles sections

**Comments:**
- 11.1 UX / Interaction Principles (MVP-1) — full block covering core flow, action hierarchy, save/history, navigation, progressive input, trust & output design, feedback format, system states, design philosophy.
- 11.2 UI / Visual Design Principles (MVP-1) — full block covering visual tone, information hierarchy, component consistency, data presentation, typography, colour, responsive/mobile-first, loading states, design philosophy.

**Before:** (Design Principles section ended at bullets with no UX/UI subsections)

**After:** Sections 11.1 and 11.2 added in full after the Design Principles bullets (see `summary.md` for the full text).

---

### A31. Line 458 / 462 — Success Metrics rewrite

**Comments:**
- Update with full revised list (Quote generation, time to generate, firm-offer conversion, engagement rate, accuracy, feedback on accuracy, feedback on clarity, follow-up channels, adjustment frequency, alternatives engagement, repeat usage).
- "Lead conversion rate (quote to enquiry)" → "Quote to firm-offer request conversion rate".
- Also add: Tracking and naming data properly (Ontology ready), Dashboard working, CRM-light working.

**Before:**
> - Quote generation completion rate
> - Time to generate quote
> - Lead conversion rate (quote to enquiry)
> - Accuracy compared to real-world pricing
> - User feedback on pricing usefulness and clarity
> - Engagement via follow-up channels
> - User feedback on quote accuracy (e.g. too high / too low signals)
> - Frequency of pricing adjustments based on feedback
> - Engagement with alternative pricing scenarios

**After:**
> - Quote generation completion rate
> - Time to generate quote
> - Quote to firm-offer request conversion rate
> - Quote-to-engagement rate (e.g. user initiates follow-up action such as WhatsApp or request for further discussion)
> - Accuracy compared to real-world pricing (where available)
> - User feedback on pricing accuracy (e.g. too high / about right / too low)
> - User feedback on pricing clarity and usefulness
> - Engagement via follow-up channels
> - Frequency of pricing adjustments based on feedback
> - Engagement with alternative pricing scenarios
> - Repeat usage (users generating multiple quotes over time)
> - Tracking and naming data properly (Ontology ready)
> - Dashboard working
> - CRM-light working

---

### A32. Line 566 — SRS roadmap alignment (Early Foundational Decisions)

**Comment:** insert new bullet — Architectural and data design decisions should consider alignment with the broader SRS roadmap to support future expansion into execution, operations, and advanced services.

**Before:**
> - Security considerations
> - Extensibility for future integrations

**After:**
> - Security considerations
> - Extensibility for future integrations
> - Architectural and data design decisions should consider alignment with the broader SRS roadmap to support future expansion into execution, operations, and advanced services.

---

### A33. Line 569 — Security: privacy/proprietary/ToS line

**Comment:** leave open wording for privacy notice, proprietary warnings, terms of service acceptance, data handling disclosures and other regulatory requirements.

**Before:** (last security bullet)
> - Consideration for data retention, deletion, and privacy obligations in system design

**After:**
> - Consideration for data retention, deletion, and privacy obligations in system design
> - Provision for privacy notice, proprietary warnings, terms of service acceptance, data handling disclosures and other regulatory requirements (wording to remain open for legal input)

---

### A34. Line 590 — Data Strategy: Ontology-ready framing

**Comment:** add — this needs to start to formalise our data architecture (structure) and strategy. Include wording that data format should be Ontology ready. Cross-reference that these records must be retained in a structured way.

**Before:**
> The system will be designed to support structured data retention, traceability, and future analytical capabilities, without requiring full implementation of all components within MVP-1.

**After:**
> The system will be designed to support structured data retention, traceability, and future analytical capabilities, without requiring full implementation of all components within MVP-1.
>
> This section begins to formalise the data architecture (structure) and strategy for the platform. Data format should be **Ontology ready**, and records must be retained in a structured way to support future analytical, model refinement, and cross-reference use cases.

---

### A35. Line 598 — Explicit data capture

**Comment:** Suggest explicitly including capture of: user inputs, pricing outputs, assumptions used, user actions (save, share, request offer), feedback signals.

**Before:**
> - System designed to enable storage of key inputs and outputs involved in pricing calculations
> - Includes consideration for external API responses, transformed datasets, and generated quotations

**After:**
> - System designed to enable storage of key inputs and outputs involved in pricing calculations
> - Includes consideration for external API responses, transformed datasets, and generated quotations
> - Explicit capture of:
>     - User inputs
>     - Pricing outputs
>     - Assumptions used
>     - User actions (save, share, request offer)
>     - Feedback signals

---

### A36. Line 596 / 619 — Data Ownership & Pricing Variance Tracking

**Comments:**
- Data Ownership & Proprietary Value block — all platform-generated data (inputs, outputs, assumptions, behaviour, feedback) is proprietary; foundation for model refinement, analytics, future competitive advantage.
- Variance tracking between budget / indicative quote values and actual executed freight rates. Not required for MVP-1 but architecture should support it.

**Before:** (end of Data Lake Readiness block)
> - Architecture designed to support introduction of a data lake for raw and historical data
> - Initial implementation may include selective storage of high-value datasets rather than full ingestion of all available data.

**After:** Both new blocks added — see `summary.md` for full text of **Data Ownership & Proprietary Value** and **Pricing Variance Tracking (Future)**.

---

### A37. Line 664–679 — Definitions refresh

**Comment:** Updated definitions for MVP, POC, API, Deterministic Pricing, Data Lake.

**Before:**
> **MVP (Minimum Viable Product)**
> The initial version of the product containing only core functionality required for validation.
>
> **POC (Proof of Concept)**
> A limited implementation used to validate feasibility and assumptions.
>
> **API (Application Programming Interface)**
> A service that allows the system to retrieve or send data to external platforms.
>
> **Deterministic Pricing**
> A pricing approach based on fixed, rule-based calculations that produce consistent outputs for identical inputs.
>
> **Data Lake**
> A storage system for raw and structured data used for analysis and future processing.

**After:**
> **MVP (Minimum Viable Product)**
> The first production-ready version of the application, containing core functionality required to generate and deliver pricing outputs (indications), validate user adoption, and support real-world commercial engagement.
>
> **POC (Proof of Concept)**
> A limited implementation used to validate technical feasibility, core assumptions, and key components prior to full MVP development.
>
> **API (Application Programming Interface)**
> A structured interface that enables the system to retrieve and exchange data with external services or platforms.
>
> **Deterministic Pricing**
> A rule-based pricing approach where outputs are calculated using defined inputs, formulas, and assumptions, producing consistent and explainable results for identical inputs.
>
> **Data Lake**
> A centralised storage system for raw and structured data, used for analysis, model improvement, and future platform capabilities.

---

### A38. Structured cost categories (supersedes A15 / A23)

**Context:** Jordan queried the vague "other associated costs" wording. Client (RRP) clarified that these sit within structured categories, not a catch-all: Voyage Base Costs, Voyage Risk & Adjustment Layer, Other Associated Voyage Costs (insurance, CEV, ILOHC, ballast bonus, emissions, freight tax, despatch), Commercial Layer, and Optional / Accessorials. Data sources are a mix of APIs, internal datasets, and spreadsheets including `C-9Tariff2019.xls` (yellow tabs) for breakbulk.

**Change:** Replaced the earlier vague bullets from A15 and A23 with the structured category list. Full list now lives in §8 (Pricing Engine) only; §7 (Technical Scope) carries a cross-reference to avoid duplication.

---

## Items Deferred to Discussion Doc

The following comments have not been applied to `summary.md` directly and instead live in [`summary-open-items.md`](summary-open-items.md). Each is listed with the reason it was deferred.

| # | Line | Topic | Reason deferred |
|---|------|-------|-----------------|
| D1 | ~178 | Admin Panel is for RatePort access only | Needs confirmation of internal-only scope and future expansion plan |
| D2 | ~202 | WhatsApp / comms provider choice | Build-affecting decision — which platform (Twilio, Zoho, direct WhatsApp API) before wording can be finalised |
| D3 | ~215 / ~308 | AI scope and governance (Jordan to review) | Explicit request to discuss AI use-cases and draft governance wording jointly |
| D5 | ~290 | Commercial layer — programmatic vs human application | Comment asks to "clarify this a bit more" — needs policy decision |
| D6 | ~315 | Snowflake wording | Requires Jordan/Scorchsoft to supply intended role and fit alongside existing data architecture |
| D7 | 486 / 488 | Risk examples (normalisation, multi-variable performance) | Examples need to be provided by domain team |
| D9 | ~529 | Key Areas for Validation review | Comment says "let's review this on the call" |
| D10 | ~537 | PDF structured data extraction | Comment says "let's review and clarify if needed" |
| D11 | ~621 | Product rules clarification (partially addressed) | "Can users edit quotes after generation?" remains open |
| D12 | ~601 | Traceability cross-reference to 8.1 | Whether audit wording lives in §8.1 or §20 is a structural call |
