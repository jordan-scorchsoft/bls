# Intent Document – V3 Amendments Log

Changes made between `summary-v2.md` and `summary-v3.md`. All amendments from the V2 amendments log (A1–A37) are carried forward into V3. This log records only the additional changes in V3.

---

## Applied Amendments

### V3-A1. Structured cost categories (supersedes earlier A15 / A23)

**Comment (client clarification):** Jordan queried the vague "other associated costs" wording. Client (RRP) clarified that these are not a catch-all but sit within structured categories. Provided breakdown: Voyage Base Costs, Voyage Risk & Adjustment Layer, Other Associated Voyage Costs (insurance, CEV, ILOHC, ballast bonus, emissions, freight tax, despatch), Commercial Layer, and Optional / Accessorials. Data sources are a mix of APIs, internal datasets, and spreadsheets including `C-9Tariff2019.xls` (yellow tabs) for breakbulk.

#### Change 1 of 2 — §7 Technical Scope (external data list)

**Before:**
> - Risk premiums
> - Mark-ups
> - Other associated voyage costs (TBC)

**After:**
> External data above feeds into the structured cost categories defined in Section 8 (Pricing Engine). Data sources are a mix of external APIs, internal structured datasets, and spreadsheet-based inputs — including the `C-9Tariff2019.xls` file (yellow tabs) for breakbulk quotes.

#### Change 2 of 2 — §8 Pricing Engine (calculation variables)

**Before:**
> - Calculate pricing based on key variables such as:
>
>     - distance
>     - cargo type
>     - time (loading/discharge)
>     - fuel costs
>     - port costs
>     - other voyage costs, risk premium, mark-up

**After:**
> - Calculate pricing across structured cost categories:
>
>     - **Voyage Base Costs (Deterministic Core):** distance / routing, vessel hire, bunker / fuel, port costs (load/discharge, canals), vessel particulars, cargo characteristics, core user inputs
>     - **Voyage Risk & Adjustment Layer:** weather / routing risk (% of sea time), delay / congestion risk (additional port days), route deviation / war risk / piracy / ECA zones
>     - **Other Associated Voyage Costs:** vessel insurance (lumpsum); miscellaneous operational costs (e.g. CEV, ILOHC); ballast bonus (distance/fuel/hire or lumpsum); emissions (linked to fuel consumption); freight tax (lumpsum or tax on cargo size); despatch (lump sum)
>     - **Commercial Layer (Post-Calculation):** risk premium (% of total voyage cost), margin / markup (% of total voyage cost), customer-specific adjustments (based on cargo size / profile)
>     - **Optional / Accessorials:** cargo & handling (per ton or per piece), commission (% of total freight), cargo insurance (% of cargo tonnage / value)

---

### V3-A2. Snowflake Data Platform section added

**Comment (from discussion item D6):** Client requested Snowflake wording be included; Jordan/Scorchsoft drafted the intended role. This resolves discussion item D6 from the open items list.

**Before:** (no section 9.1 existed; Data Management Microservice heading)

**After:**

Heading changed:
> ### Data Management Microservice or Snowflake Platform

New section added:
> ## 9.1 Snowflake Data Platform
> Heavily subject to R&D, proposed utilisations for exploration around potential purpose fit for the following purposes:
>
> - Data lake + data platform / management layer (Utilises Cloud Platform storage like S3 for actual storage)
> - Pulling in & caching data (ingestion + serving)
> - Normalising / sanitising / transforming API data
> - Precomputing calculations (e.g. pricing)
> - Storing historical data / audit / time-based data
> - Snowflake Marketplace (data sharing & integrations)
> - Snowflake Cortex REST/Analyst AI for Analysing & Querying - Can utilise OpenAI, Anthropic etc models sampling data inside Snowflake platform

---

### V3-A3. Communications provider — Twilio / Zoho exploration

**Comment (D2 resolution):** Client confirmed WhatsApp-first for commercial comms, email for system/account, SMS as lightweight backup. Scorchsoft presenting Twilio and Zoho as exploration options, final selection subject to R&D.

**Before:**
> - External communication services (Providers TBC):
>     - WhatsApp Message conversation initiation
>     - SMS outgoing communications
>     - Email outgoing communications
>     - Incoming communication routing tbc depending on direction of communication management

**After:**
> - External communication services:
>     - WhatsApp messaging (primary commercial communication channel)
>     - Email (account, password, system communications)
>     - SMS (lightweight backup for users without WhatsApp)
>     - Incoming communication routing (approach dependent on provider)
>
>     Two provider options under exploration: **Twilio** (more flexible, unified API, requires custom admin interface) and **Zoho** (faster to implement, built-in inbox, less flexible). Final selection subject to R&D.

---

### V3-A4. AI scope and guardrails

**Comment (D3 resolution):** Agreed AI stays assistive and bounded for MVP-1. Basic guardrails added to Intent doc; detailed governance deferred to R&D.

**Before:** (§8.1 ended with "AI is used strictly as a decision-support tool…")

**After (new blocks added):**
> **AI Scope (MVP-1)** — recommendations, alternative scenario generation, explanation/summarisation of pricing outputs, contextual insight. AI will not autonomously set, modify, or override deterministic outputs.
>
> **AI Guardrails (MVP-1)** — outputs labelled as AI-generated, predefined response structures where possible, acknowledgement that full deterministic control of AI language is not feasible, detailed governance to be developed during R&D as a living document.

---

### V3-A5. Admin reference data — cargoes, ports, tariffs

**Comment (A16 update):** Client clarified: ports = reviewable + internal update; cargoes = internal CRUD with structured assumptions (stow factors, IMDG code); breakbulk tariff/plug data = editable internally.

**Before:**
> - Reference data management (purpose / function TBC)
>     - List of cargoes
>     - List of load and discharge ports

**After:**
> - Reference data management
>     - Ports — reviewable reference lists with internal update capability
>     - Cargoes — internal ability to add, update, and maintain plug values and structured assumptions (e.g. stow factors, IMDG code)
>     - Breakbulk tariff / plug data — editable internally

---

### V3-A6. Quote versioning / audit trail

**Comment (D11 resolution):** Client confirmed: versioning or new instance with linkage, no overwriting without audit trail.

**Before:**
> - Each regenerated quote (after material changes) creates a new quote instance

**After:**
> - Each regenerated quote (after material changes) creates a new quote instance with clear linkage to the original. Prior quote data must not be overwritten without an audit trail.
> - Quote versioning approach (versioned updates vs new linked instances) to be confirmed during R&D, with traceability as the guiding principle

---

### V3-A7. PDF / spreadsheet data extraction clarified

**Comment (D10 resolution):** Structured spreadsheet inputs yes (e.g. provided tariff examples). PDF extraction deferred unless R&D confirms APIs/structured data are insufficient.

**Before:**
> - Structured data extraction from PDF's where data not available as structured data from API endpoints

**After:**
> - Structured spreadsheet data extraction where relevant (e.g. tariff data from provided examples)
> - PDF data extraction — deferred unless R&D confirms external APIs / structured data sources are insufficient for required data points

---

### V3-A8. Snowflake section expanded — phased adoption

**Comment (V3-A2 update):** Following discussion, Snowflake reframed from "explore everything" to phased adoption: core capabilities intended for MVP-1 (subject to R&D validation), with advanced capabilities explored post-MVP. Client's four questions (what problem, optional vs recommended, trade-offs, Opex) addressed.

**Before:** (V3-A2 wording — bullet list of potential uses, "heavily subject to R&D")

**After:** §9.1 restructured into:
> - MVP-1 Scope (intended, subject to R&D validation): data lake + storage layer, data ingestion + transformation, historical data / audit storage
> - Subject to R&D (explore post-MVP): precomputing calculations, Snowflake Marketplace, Snowflake Cortex AI
> - Opex consideration noted (consumption-based pricing)
> - §9 heading updated: "Data Management (Snowflake Platform)"

---

### V3-A9a. Accessorial pricing options examples (missed from round 1)

**Comment (L58, 07/04 07:01):** new bullet point "Accessorial pricing options - such as cargo insurance, brokerage commissions, part cargo option, Rightship ratings min 3 star, Vessel Flag requirements, laycan 7 days (Shipping window) etc."

**Before:** (no accessorial examples bullet in §4)

**After (added to §4 Desired Outcome):**
> - Accessorial pricing options — such as cargo insurance, brokerage commissions, part cargo option, Rightship ratings (min 3 star), vessel flag requirements, laycan 7 days (shipping window) etc.

---

### V3-A9. Multiple cargo handling types (bulk + breakbulk)

**Comment (L324, 16/04):** The system must support multiple cargo handling logic types including bulk (tonnage-based) and breakbulk/project cargo (dimension-based: revenue tons, heaviest lift, L/W/H). Also reference tariff spreadsheet plus markup for pricing output.

**Before:** (no cargo type distinction in §8)

**After (added to §8 after opening line):**
> The system must support multiple cargo handling logic types, including:
> - **Bulk cargo** — tonnage-based pricing
> - **Breakbulk / project cargo** — dimension-based inputs (revenue tons, heaviest lift, dimensions L/W/H)
>
> Pricing logic must accommodate both volume-based and piece-based calculation models. For breakbulk pricing, the provided tariff examples (e.g. USC 09 tariff) plus markup should be used for pricing output.

---

### V3-A10. Key validation: API cost and data value

**Comment (L529, 16/04):** Key validation should include cost of external API usage per quote, cost vs value of each data source, identification of high-cost vs low-value data inputs. Required for long-term commercial viability.

**Before:** (§16 ended with PDF extraction line)

**After (added to §16):**
> - Cost of external API usage per quote
> - Cost vs value of each data source (identification of high-cost vs low-value data inputs)
>
> This is required to ensure long-term commercial viability of the pricing engine.

---

### V3-A11. Quote templates and expiry/validity

**Comment (L296 + L621, 16/04):** Users should be able to reuse previous quotes as templates. Quote expiry/validity logic should be defined.

**Before:**
> - Users may revisit previously generated quotes via quote history

**After:**
> - Users may revisit previously generated quotes via quote history and use previous quotes as templates for new quotes
> - Quote expiry / validity logic should be defined (affects pricing logs, auditability, and future subscription model)

---

## Items Deferred to Discussion Doc

Carried forward from V2. Items resolved in this version are marked.

| # | Topic | Status |
|---|-------|--------|
| D1 | Admin Panel is for RatePort access only | clarified |
| D2 | WhatsApp / comms provider choice | **Resolved** — V3-A3 |
| D3 | AI scope and governance | **Resolved** — V3-A4 (basic guardrails added; detailed governance deferred to R&D) |
| D5 | Commercial layer — programmatic vs human application | Still open — needs policy decision |
| D6 | Snowflake wording | **Resolved** — V3-A2 / V3-A8 |
| D7 | Risk examples | Still open — to be discussed on call; internal risk assessment report available to share |
| D9 | Key Areas for Validation review | Still open — to be discussed on call |
| D10 | PDF structured data extraction | **Resolved** — V3-A7 |
| D11 | Quote editing after generation | **Resolved** — V3-A6 (versioning/linkage, detail to R&D) |
| D12 | Traceability cross-reference to 8.1 | Still open — structural decision |
