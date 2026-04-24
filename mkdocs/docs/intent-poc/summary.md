# Intent Document – Spectrum POC (MVP-1)

---

## 1. Overview

**Purpose**  
To define the intended direction of the Spectrum platform, including the problem space, proposed solution, and key areas requiring validation before committing to full development.

The primary goal of the POC is to validate the feasibility of generating reliable, explainable pricing outputs from aggregated external data sources.

This document is intended to align stakeholders on:
- What is being proposed  
- Why it matters  
- What needs to be validated during the POC phase  
 
**Audience**  
Client, Product Manager, Technical Lead, Developers  

**Scope**  
Minimum Viable Product (MVP-1)

---

## 2. Product Intent

The Spectrum platform is intended to provide a **pricing intelligence and decision-support platform** primarily for commercial users (traders, operators, brokers) in assisting and facilitating the estimation process of bulk freight costs.

The platform aims to:

- Provide speed, transparency, and decision support for commercially experienced users  
- Provide transparency into how pricing is constructed  
- Offer alternative options to reduce costs  
- Initiate commercial engagement and transaction flow (e.g. Request Firm Offer)  

This is not just a quotation tool, but a **pricing intelligence platform** designed to replace fragmented, manual, and opaque processes with a unified experience.

While MVP-1 focuses on pricing, Spectrum is intended as the entry point into a broader chartering lifecycle platform, as outlined in the SRS roadmap, which will expand to include booking, contract management, voyage execution, and other services per the roadmap in the SRS requirements in future phases.

---

## 3. Problem Statement

- Bulk freight pricing is complex and difficult to estimate without specialist knowledge  
- Existing tools are designed for industry professionals and are not accessible to general users  
- Pricing data is fragmented across multiple systems and providers  
- Cost calculations depend on numerous variables (route, cargo, timing, fuel, etc.)  
- Current processes are manual, opaque, and inefficient  
- There is no unified, user-friendly platform for obtaining and understanding freight pricing  
- The client lacks a streamlined digital channel for generating and qualifying leads  

---

## 4. Desired Outcome

A simple, intuitive platform that enables users to:

- Input shipment details  
- Receive an instant price estimate with contextual pricing output, including:
    - Market range / benchmark comparison
    - Positioning vs market (low / mid / high)
    - Confidence level
- Understand how pricing is constructed  
- Access alternative pricing opinions, that explore options to reduce costs  
- Accessorial pricing options — such as cargo insurance, brokerage commissions, part cargo option, Rightship ratings (min 3 star), vessel flag requirements, laycan 7 days (shipping window) etc.  
- Receive a structured quote (PDF via email or WhatsApp)  
- Initiate communication with the client  

The platform should serve both as a **pricing tool** and a **lead generation channel**.

All pricing outputs are indicative and intended to support early-stage decision making. They are not binding commercial offers and may be subject to change based on contractual terms, market conditions, and further validation.

**Indicative Pricing vs Firm Offer**

All pricing generated in MVP-1 is indicative and intended for decision support. Users may request a **Firm Offer**, which represents:

- A validated commercial proposal  
- Subject to vetting, terms, and availability  

The system should clearly communicate this distinction in both UI and outputs.

---

## 5. User Journey (MVP-1)

1. User accesses the application  
2. User inputs key shipment data (required fields). User has option to input accessorial options.  
3. System generates an instant price estimate  
4. User receives:
    - Price estimate  
    - Cost breakdown  
    - Alternative pricing scenarios  
5. Full freight indication is delivered via email or WhatsApp (PDF format) with pricing alternatives and price breakdown.  
6. User may:
    - Request Firm Offer (primary action — transition from indication to execution)
    - Save Quote
    - Share (e.g. WhatsApp / PDF)
    - Provide feedback  
    - Initiate conversation  
    - Ignore  

**Quote Lifecycle (MVP-1)**

Each quote progresses through defined states:

- Draft (input stage)
- Generated (pricing output created)
- Shared (sent via WhatsApp / PDF)
- Feedback Received (optional)
- Firm Offer Requested (user initiated)
- Closed / Expired

This lifecycle supports tracking, auditability, and future workflow expansion.

---

## 6. Target Users

- Manufacturers / Mills  
- Traders  
- Brokers / Agents  
- Government / Institutional users  
- Consultants  

All users share a common goal:  

- Quickly determine the cost of moving goods  

---

## 7. Scope

### Product Scope (MVP-1)

- Quotation tool interface  
- Instant pricing engine, with alternative and accessorial pricing options  
- PDF quote generation  
- Email / WhatsApp delivery  
- Basic lead capture  
- Request Firm Offer (conversion action) — primary commercial action, even if initially routed via WhatsApp / manual handling  

**Records / Tracking (Light CRM Foundations)**

For MVP-1, a lightweight internal record and tracking capability is required, without implementing a full CRM system. The purpose is to allow internal users to review and manage commercial activity generated through the platform.

Minimum requirements:

- Customers / companies
- Quotes and quote status
- Message history (email / WhatsApp)
- Documents and key structured data points

This should live within the main application stack (e.g. relational database + file/object storage) and be accessible through a simple admin/internal review interface for search, filtering, and review.

---

### Technical Scope (MVP-1)

Implementation within MVP-1 will prioritise core functionality, with advanced capabilities introduced incrementally where they provide clear value. The MVP-1 scope is intentionally limited to core pricing functionality, with future modules and capabilities aligned to the broader roadmap defined in the SRS.

#### Coverage


##### Architectural

- Initial system architecture to support scalability and future expansion
- Infrastructure setup and configuration
- System design supporting future data retention, replayability, and analytical use cases
- Modular system design to support future expansion (contracts, operations, execution)
- Code based infrastructure (infrastructure as code) creation, blueprint for infrastructure for predictability and repeatability

##### Backend services

- Authentication
    - Token based API authentication to support mobile application
    - Session based to support Admin Panel
- Pricing engine (multi-variable calculation and modelling)
- Data normalisation and structured data layer
- Pricing transparency and explainability mechanisms
- Background job processing (for asynchronous operations and API coordination)

- Generation of PDF quotes with full terms and conditions, alternative pricing, accessorial add-ons (if any), theme of transparency
- External service utilisation & interactions ([Draft provider list](#22-drafted-3rd-party-service-list))
    - External API aggregation and orchestration
    - Core external data integration foundations
    - External services providing data utilised in primarily for quotation formula:

        - Bunker / fuel pricing data
            - Fuel cost to be used with ship particulars (fuel consumption), to establish cost of fuel per day on voyage
        - Port data and restrictions
            - Whether ports in route viable for product type, ship size
            - Port names/locations for autocomplete (may need to utilise separate geolocation service in combination with this)
        - Port costs and tariffs
            - Establish additional costs to voyage
        - Distance tables and routing data
            - Retrieving possible routes for voyage, as well as total distance for routes
        - Vessel particulars data
            - Establish fuel consumption, average speed, storage capacity, storage locations (covered, uncovered), ideal trip durations (long distance ships, short distance), suitability for route (can handle harsh seas, extreme weather etc)
        - Market / hire rate data
            - Cost of boat per day (used with boat average speed and voyage distance to get total hire cost)
        - Cargo / commodity reference data
            - Cargo density (how much can fit on a ship)
            - Conditions required for product to be transported
            - Regulations around transferring product
            - Autocompletion of types
        - Weather and voyage risk data
            - Whether voyage will be possible at all, whether route may need to be changed according to weather

        External data above feeds into the structured cost categories defined in Section 8 (Pricing Engine). Data sources are a mix of external APIs, internal structured datasets, and spreadsheet-based inputs — including the provided tariff examples for breakbulk quotes.

    - External communication services:

        - WhatsApp messaging (primary commercial communication channel)
        - Email (account, password, system communications)
        - SMS (lightweight backup for users without WhatsApp)
        - Incoming communication routing (approach dependent on provider)

        **Provider direction (subject to R&D validation):**

        Two options are being explored:

        - **Twilio** — more flexible, supports WhatsApp + SMS + Email via unified API. Requires custom admin interface for message management. Higher build effort but greater long-term control and extensibility.
        - **Zoho** — faster to implement, provides built-in CRM-like inbox and contact management. Less custom build but more constrained in flexibility and customisation.

        Final provider selection to be confirmed during R&D based on simplest MVP implementation with clean admin handling.

    - Artificial intelligence services

        - Completions API (OpenAI Drafted)

##### Administrative panel (For RatePort Staff & Administrators)

- Authentication
    - Login
    - Logout
    - Reset Password

- Users
    - List view
    - Single view

- Companies
    - List view
    - Single view

- Reference data management
    - Ports — reviewable reference lists with internal update capability
    - Cargoes — internal ability to add, update, and maintain plug values and structured assumptions (e.g. stow factors, IMDG code)
    - Breakbulk tariff / plug data — editable internally

- List quotes
    - List view
    - Single view
        - User inputs
        - Quotation
            - Detailed cost breakdown and sources used (to support review of indications before offering firm — human in the loop)
            - Route displayed on a map
            - Options provided
        - Activity log

- Internal Pricing Review / Audit View

    Each generated quote must have an internal review record available for administrative and pricing oversight purposes.

    Minimum internal review record should include:

    - Full deterministic calculation / cost breakdown
    - All inputs and assumptions used
    - Data source attribution (API / manual / defaulted)
    - Timestamps and internal notes

    This internal view supports pricing validation, dispute review, commercial oversight, future model refinement, and auditability/explainability. This review capability is internal-facing and does not need to be exposed to end users in MVP-1.

- View & respond to communications (To be explored, if communication platform management not a better option)

##### Mobile Application

MVP-1 is intended to be a production-ready mobile application suitable for deployment via the Apple App Store, enabling real users to generate pricing outputs and initiate commercial engagement.

- Architectural design foundations
- Visual design/style foundations (graphics are a key focus)
- Reusable component creation
- Data management
- Authentication (Register, Login, Logout, Reset Password)
- Onboarding
- API communication
- Quote form interfaces
- Form input autocompletions
- AI recommendations display
- Map
    - Embedding of 3d map
    - Display route anotated on map
- Quotation display
    - Structured data breakdown
    - Graphs to highlight cost categories, scenarios
- In app subscriptions
- One time app purchase payment
- Light in-app notification capability for system messages and announcements (e.g. "New features coming soon", "Check this out"). Implemented as a simple banner or message on login/dashboard — full notification system not required for MVP-1.

**Product Behaviour Rules (MVP-1)**

To ensure consistent system behaviour and avoid ambiguity during development:

- A quote reference is generated only when a pricing output is produced (not when a user starts input)
- Each regenerated quote (after material changes) creates a new quote instance with clear linkage to the original. Prior quote data must not be overwritten without an audit trail.
- Users may revisit previously generated quotes via quote history and use previous quotes as templates for new quotes
- Quotes may be saved automatically and/or manually for later reference
- Quote versioning approach (versioned updates vs new linked instances) to be confirmed during R&D, with traceability as the guiding principle
- Quote expiry / validity logic should be defined (affects pricing logs, auditability, and future subscription model)
- User actions (save, share, request offer, feedback) must be tracked
- Communication (e.g. WhatsApp initiation) is triggered only after explicit user action


##### Deployments

- Automated deployment pipelines
    - Application container building
    - Application container installation
- Assistance in creation of app store account
- Assistance in creation of app store listing
- Mobile application compiling and release creation

---

### Out of Scope (MVP-1)

- Contract execution / booking system  
- Advanced negotiation workflows
- Full CRM system
- KYC automation  
- Advanced analytics / reporting  
- Full automation of pricing optimisation (Automatic changes of pricing algorithms, data sources, this to begin with will be fixed algorithms and data sources (changeable but not by itself))

---

## 8. Core Concept: Pricing Engine

At the core of the platform is a **multi-variable pricing engine**.

The system must support multiple cargo handling logic types, including:

- **Bulk cargo** — tonnage-based pricing
- **Breakbulk / project cargo** — dimension-based inputs, which may include:
    - Revenue tons
    - Heaviest lift
    - Dimensions (L/W/H)

Pricing logic must accommodate both volume-based and piece-based calculation models. For breakbulk pricing, the provided tariff examples (e.g. USC 09 tariff) plus markup should be used for pricing output.

The system is intended to:

- Aggregate data from multiple external APIs, and PDF documents, Excel spreadsheets for tariffs and other voyage costs / mark-up etc.  
- Normalise all inputs into consistent formats  
- Calculate pricing across structured cost categories:

    - **Voyage Base Costs (Deterministic Core):** distance / routing, vessel hire, bunker / fuel, port costs (load/discharge, canals), vessel particulars, cargo characteristics, core user inputs
    - **Voyage Risk & Adjustment Layer:** weather / routing risk (% of sea time), delay / congestion risk (additional port days), route deviation / war risk / piracy / ECA zones
    - **Other Associated Voyage Costs:** vessel insurance (lumpsum); miscellaneous operational costs (e.g. CEV, ILOHC); ballast bonus (distance/fuel/hire or lumpsum); emissions (linked to fuel consumption); freight tax (lumpsum or tax on cargo size); despatch (lump sum)
    - **Commercial Layer (Post-Calculation):** risk premium (% of total voyage cost), margin / markup (% of total voyage cost), customer-specific adjustments (based on cargo size / profile)
    - **Optional / Accessorials:** cargo & handling (per ton or per piece), commission (% of total freight), cargo insurance (% of cargo tonnage / value)

All calculations are expected to resolve into:

> Time (days) and Volume (tonnage), and dollar per revenue ton, or lumpsum costs, or a percentage of a variable

The engine should support:

- Base pricing estimates  
- Alternative pricing scenarios to help reduce costs  

Initial implementation will prioritise:

- Simplicity  
- Speed  
- Commercially useful accuracy over precision  

The pricing model is expected to evolve over time through data collection and feedback. This evolution is expected to be supported by retained historical data and feedback-driven refinement.

Initial outputs are expected to provide indicative pricing within a reasonable tolerance, sufficient to support early-stage decision making rather than final contractual pricing.

**Commercial Layer (Post-Calculation)**

In addition to base pricing, the system will support a commercial adjustment layer, which may include:
- Risk and contingency adjustments
- Margin / markup considerations
- Customer-specific pricing adjustments

In MVP-1, commercial adjustments will be configured and reviewed by internal users via the admin panel before a firm offer is made. This layer is expected to evolve over time, with increasing sophistication introduced in later phases.

## 8.1 Pricing Governance Model

The pricing system is composed of two distinct layers:

Deterministic Pricing Layer
- All base pricing calculations are rule-based and reproducible
- Derived from structured inputs and external data sources
- Fully auditable and version-controlled

AI Augmentation Layer
- Provides recommendations, explanations, and alternative scenarios
- Does not modify deterministic outputs without explicit user awareness
- All outputs must be explainable, with clear reasoning and input attribution

AI is used strictly as a decision-support tool and not as an autonomous pricing mechanism.

**AI Scope (MVP-1)**

For MVP-1, AI usage is assistive and bounded. Intended use cases:

- Pricing recommendations and alternative scenario generation
- Explanation and summarisation of pricing outputs
- Supporting user decision-making with contextual insight

AI will not autonomously set, modify, or override deterministic pricing outputs.

**AI Guardrails (MVP-1)**

- AI outputs must be clearly labelled as AI-generated
- Predefined response structures and rules will be applied where possible
- AI responses may vary for non-factual outputs; full deterministic control of AI-generated language is not feasible
- Detailed AI governance policy to be developed during R&D and maintained as a living document


---

## 9. Proposed Technical Direction (Subject to Validation)

The following represents an initial technical direction and may evolve based on validation findings.

### Infrastructure

- (TBC) Serverless web server (e.g. Nginx)  
- (TBC) Serverless application containers  
- Background job processing container  
- Relational database service  
- Cache management system  

Serverless drafted due to unlimited scaling ability, ability to fine tune and optimise to the application needs. A physical server can also be used if that was preference, or multiple physical servers to support scaling.

---

### Backend
- Internal API  
- Administrative panel  
- Compute functions  

---

### Data Management (Snowflake Platform)
- Snowflake adopted as the data platform foundation (see §9.1)

---

### Data
- Relational database (structured operational data)  
- Object storage (data lake for raw and historical data)  
- In-memory caching (performance optimisation)  

---

### Frontend
- Mobile application (Expo / React Native – iOS first)  
- State management library  

---

### Monitoring
- Error monitoring platform  
- Service uptime monitoring  
- External API monitoring

## 9.1 Snowflake Data Platform

Snowflake is adopted as the data platform foundation for Spectrum, with specific capabilities phased in. Rather than an all-or-nothing adoption, the platform will utilise Snowflake where it provides clear value from the outset and expand usage as the product matures.

**MVP-1 Scope (Intended, subject to R&D validation)**

The following Snowflake capabilities are intended for MVP-1, pending R&D validation:

- **Data lake + storage layer** — unified data platform and management layer, utilising cloud platform storage (e.g. S3) for actual storage. Replaces the need for a separate custom data management microservice.
- **Data ingestion + transformation** — pulling in, normalising, sanitising, and transforming external API data via Snowflake pipelines (Snowpipe, SQL / Snowpark). Provides a consistent internal data layer.
- **Historical data / audit storage** — storing time-based data, audit trails, and pricing history. Snowflake's time travel and versioning capabilities support traceability and auditability requirements.

**Subject to R&D (Explore post-MVP or during R&D)**

The following capabilities are of interest but require further validation before commitment:

- **Precomputing calculations** (e.g. pricing via scheduled jobs / incremental pipelines)
- **Snowflake Marketplace** — access to shared datasets and data provider integrations
- **Snowflake Cortex AI** — utilising LLMs (OpenAI, Anthropic, etc.) to analyse and query data inside the Snowflake platform. Strongest when data lives within Snowflake; not a full replacement for general-purpose AI APIs.

**Opex Consideration**

Snowflake operates on a consumption-based pricing model (compute + storage). At MVP scale costs are expected to be modest but are ongoing and usage-dependent. This should be factored into commercial viability analysis.


---

## 10. High-Level Approach

### Architectural Principles

#### Test-Driven Development (TDD)
Development is intended to follow a test-driven approach:

- Define acceptance criteria before implementation  
- Create unit tests prior to development  
- Validate functionality against expected scenarios  

This supports robustness and reduces regression risk.

---

#### External Service Abstraction
Given reliance on multiple external APIs:

- Integrations will be treated generically rather than platform-specific  
- Interfaces and abstractions will be used to standardise interactions  
- Providers can be replaced with minimal disruption  

---

#### Data Normalisation
All external data will be:

- Transformed into a consistent internal structure  
- Standardised in format and casing  
- Processed via adapter layers  

This ensures predictable behaviour regardless of source.

---

#### Performance & User Experience
All architectural decisions will prioritise:

- Fast response times  
  Where real-time aggregation is not feasible, the system may utilise pre-processing, caching, or asynchronous workflows to maintain a responsive user experience.
- Minimal required user input  
- A simple and responsive user experience  

---

#### Asynchronous Processing
Due to reliance on external services:

- Background processing will be used for heavy or multi-step operations  
- Retry and failure handling strategies will be implemented  
- Caching may be used where appropriate to improve responsiveness  

The system will account for incomplete or unavailable data through fallback logic, default values, or partial estimations where appropriate.

The system must remain functional even when external data sources are unavailable.

This will be achieved through:
-	Cached data
-	Default assumptions
-	Partial or degraded pricing outputs

The system should always return a usable estimate where possible.

#### User Input & Defaulting Strategy
The system will prioritise minimal required user input to generate a quote.

Where inputs are missing or incomplete:
- Sensible defaults will be applied
- All defaults and assumptions must be clearly communicated to the user
- Users may optionally refine inputs to improve accuracy

This approach balances speed and usability with pricing accuracy. 

#### Explainability by Design
All pricing outputs must be explainable and transparent.

This includes:
- Clear breakdown of cost components
- Identification of contributing data sources
- Disclosure of assumptions and defaults
- Market benchmark comparison
- Pricing position vs market
- Confidence level

Explainability is a core system requirement and not an optional feature.

---

## 11. Design Principles

- Simplicity over complexity  
- Minimal required user input  
- Progressive disclosure of detail  
- Fast feedback (instant results)  
- Transparency in pricing  
- Flexibility for future expansion  
- User confidence in pricing outputs (qualitative feedback)
-	Trust through explainability
-	Speed over completeness (initially)
- Clear next actions (e.g. Request Firm Offer)

### 11.1 UX / Interaction Principles (MVP-1)

The UX for MVP-1 should prioritise clarity, speed, and commercial action, ensuring the product functions not just as a pricing tool, but as a decision-support and engagement platform.

**Core User Flow**

The primary user journey should follow a clear and consistent structure:

> Input → Generate Quote → Review → Action

**Action Hierarchy (Critical)**

The interface should guide users toward the intended commercial outcome.

- **Primary Action:** Request Firm Offer (transition from indication → execution)
- **Secondary Actions:** Save Quote, Share (e.g. WhatsApp / PDF)
- **Tertiary Actions:** Provide Feedback

All screens should reinforce this hierarchy visually and functionally.

**Save, History & Return**

Users must be able to:

- Save quotes (automatically and/or manually)
- Access a basic quote history
- Revisit and compare previous quotes

This supports real-world usage where users evaluate multiple scenarios before acting.

**Navigation Behaviour**

- Back (←) = return to previous step
- Close (✕) = exit flow
- User inputs should be preserved where possible

**Progressive Input Design**

The input process should be structured in steps rather than a single long form.

**Trust & Output Design**

The quote output must communicate not just a price, but confidence and context. In addition to pricing, the UI should support:

- Market comparison / reference points
- Price positioning (e.g. low / mid / high vs market)
- Confidence indicators
- Clear assumptions and disclaimers

**Feedback (Structured, Optional)**

Feedback should be simple, structured, and optional. Recommended format:

- Price perception: Too Low / About Right / Too High
- Actionability: Yes / Maybe / No

**System Feedback (Loading / Processing States)**

System states should reinforce speed and reliability. Example:

- "Generating your quote…"
- "Analysing routes and market data…"

**Design Philosophy**

- Clarity over complexity
- Speed over perfection
- Action over exploration
- Trust over automation

### 11.2 UI / Visual Design Principles (MVP-1)

The UI should reflect a modern, professional, and high-trust commercial platform, aligned with the expectations of chartering, trading, and logistics professionals. The goal is not visual complexity, but clarity, confidence, and usability.

**Visual Tone**

The interface should feel clean, minimal, professional (not playful or consumer-like), data-focused, and high-trust (financial / trading environment).

**Information Hierarchy**

Screens should clearly prioritise:

- Primary output (price / key result)
- Supporting context (market, breakdown, assumptions)
- Actions (Request Firm Offer, Save, Share)

Users should immediately understand: "What is the number?" and "What should I do next?"

**Component Consistency**

Use consistent UI patterns across the app: buttons (primary / secondary clearly differentiated), input fields (standardised layout and labelling), cards / sections for grouping information, icons used sparingly and consistently. Consistency is more important than creativity.

**Data Presentation**

Pricing and data should be easy to scan, clearly structured, and visually separated (sections, spacing, grouping).

**Typography & Readability**

Numbers (pricing) should be prominent and easy to identify.

**Use of Colour**

Colour should be functional, not decorative. Examples: highlight primary actions, indicate status (e.g. alerts, changes), support market positioning (e.g. low / mid / high).

**Responsive & Mobile-First Design**

The UI should be designed with mobile-first considerations.

**Loading & System States**

Visual feedback should be clear and minimal.

**Design Philosophy**

- Professional over flashy
- Clarity over density
- Confidence over complexity

---

## 12. Success Metrics

- Quote generation completion rate
- Time to generate quote
- Quote to firm-offer request conversion rate
- Quote-to-engagement rate (e.g. user initiates follow-up action such as WhatsApp or request for further discussion)
- Accuracy compared to real-world pricing (where available)
- User feedback on pricing accuracy (e.g. too high / about right / too low)
- User feedback on pricing clarity and usefulness
- Engagement via follow-up channels
- Frequency of pricing adjustments based on feedback
- Engagement with alternative pricing scenarios
- Repeat usage (users generating multiple quotes over time)
- Tracking and naming data properly (Ontology ready) - TBC as to how this will be measured as a metric
- Dashboard working (Fully functional, error free, quantified by UAT)
- CRM-light working (Fully functional, error free, quantified by UAT)

---

## 13. Assumptions

- External APIs provide sufficient and reliable data  
- Users can supply the minimum required inputs  
- Default values can be used where data is incomplete  
- Initial pricing can be indicative rather than exact  
- Users prioritise simplicity

---

## 14. Risks & Unknowns

- External API limitations (data quality, rate limits, cost, reliability)  
  Multiple providers may be evaluated where possible to reduce dependency on any single external source.
- Complexity of pricing normalisation  
- Risk of inaccurate estimates affecting trust  
- Performance challenges with multi-variable calculations  
- User misunderstanding of indicative vs final pricing 
- Growth of stored data over time and associated storage cost considerations  
- Complexity of organising and managing large volumes of structured and unstructured data  
- "Pricing results return in < 1.5 seconds for standard routes (95th percentile)" - This might not be viable depending on speed of external API responses
- Risk of over-reliance on default assumptions in early-stage pricing
- Risk of misalignment between deterministic pricing outputs and real-world negotiated outcomes

---

## 15. Feedback & Learning Loop

The platform is expected to improve over time through feedback:

- User feedback on pricing accuracy  
- Comparison against external or real-world quotes  
- Internal review of discrepancies  
- Incremental refinement of pricing logic  

Future iterations may introduce:

- Data-driven optimisation  
- Automated model adjustments  
- Advanced analytics  

**User Feedback Capture**

The system will capture structured feedback on pricing outputs, including:
- User indication of pricing accuracy (e.g. too high / too low)
- Optional qualitative feedback
- Engagement with alternative pricing options

This feedback will be used to:
- Refine pricing assumptions
- Identify systematic inaccuracies
- Improve future pricing models

Feedback collection will be designed to be lightweight and require minimal user effort. 

---

## 16. Key Areas for Validation

- Ability of external APIs to provide required data  
- Data consistency across providers  
- API performance and rate limits  
- Cost viability relative to expected margins  
- Overall feasibility of generating reliable estimates
- Feasibility of capturing and structuring data for future traceability and analysis
- Structured spreadsheet data extraction where relevant (e.g. tariff data from provided examples)
- PDF data extraction — deferred unless R&D confirms external APIs / structured data sources are insufficient for required data points
- Cost of external API usage per quote
- Cost vs value of each data source (identification of high-cost vs low-value data inputs)

This is required to ensure long-term commercial viability of the pricing engine.

---

## 17. Validation Plan (POC)

- Integrate a limited number of external APIs  
- Generate test quotes using known scenarios  
- Compare results against real-world benchmarks / existing software used for quotations
- Gather feedback from initial users  
- Validate:
    - accuracy  
    - performance  
    - usability
    - interaction


The POC will focus on validating both technical feasibility and the practical usefulness of generated pricing outputs.

---

## 18. Early Foundational Decisions

The following areas require early alignment due to long-term impact:

- Data retention policies  
- Data classification and importance  
- Hosting strategy (region, compliance)  
- Security considerations  
- Extensibility for future integrations  
- Architectural and data design decisions should consider alignment with the broader SRS roadmap to support future expansion into execution, operations, and advanced services.


## 19. Security & Data Protection

Suggested wording:

Security & Data Protection

Security is a foundational consideration for the Spectrum platform, both to protect client and user data and to support trust in the platform’s outputs and communications.

Initial security direction includes:

- Secure authentication and session management for all users
- Passwords stored using strong one-way hashing algorithms and never stored in plain text
- Role-based access controls to restrict access to data and administrative functionality
- Encryption of sensitive data in transit and, where appropriate, at rest (fields/data categories other than password to be encrypted at rest will need to be provided)
- Secure handling of personal and company information collected during onboarding, quotation, and communication flows
- Audit logging of key user and administrative actions
- Secure management of API credentials, tokens, and third-party service secrets
- Principle of least privilege across infrastructure, services, and internal administration
- Consideration for data retention, deletion, and privacy obligations in system design
- Provision for privacy notice, proprietary warnings, terms of service acceptance, data handling disclosures and other regulatory requirements (wording to remain open for legal input/refinement and changes)

---

## 20. Data Strategy & Retention

The system will be designed to support structured data retention, traceability, and future analytical capabilities, without requiring full implementation of all components within MVP-1.

This section begins to formalise the data architecture (structure) and strategy for the platform. Data format should be **Ontology ready**, and records must be retained in a structured way to support future analytical, model refinement, and cross-reference use cases.

Key principles:

**Foundations for Data Retention**

- System designed to enable storage of key inputs and outputs involved in pricing calculations
- Includes consideration for external API responses, transformed datasets, and generated quotations
- Explicit capture of:
    - User inputs
    - Pricing outputs
    - Assumptions used
    - User actions (save, share, request offer)
    - Feedback signals

This is critical for future pricing refinement and analytics.

**Traceability & Auditability**

- Ability to trace pricing outputs back to contributing inputs and logic
- Supports review, validation, and comparison of historical quotes

**Extensible Data Architecture**

- Data structures designed to support future versioning of pricing logic, formulas, and datasets
- Avoidance of tightly coupled or non-replayable calculations

**Data Importance & Classification**

- Categorisation of data based on importance and usage
- Enables future retention policies, storage strategies, and cost management

**Data Lake Readiness**

- Architecture designed to support introduction of a data lake for raw and historical data
- Initial implementation may include selective storage of high-value datasets rather than full ingestion of all available data.

**Data Ownership & Proprietary Value**

All data generated through the platform, including:

- User inputs
- Pricing outputs
- Assumptions
- User behaviour and feedback

should be treated as proprietary platform data. This data will form the foundation for pricing model refinement, analytics, and future competitive advantage. System design should ensure this data is structured, retained appropriately, and accessible for analysis.

**Pricing Variance Tracking (Future)**

Over time, the platform should support tracking of pricing performance by comparing:

- Budget / indicative quote values
- Actual executed freight rates
- Variance between estimated and realised outcomes

This will enable continuous pricing model refinement, performance benchmarking, and improved user trust and transparency. Not required for MVP-1, but should be considered in data structure and architecture design from the outset.

## 21. Supporting information/resources required

- External API's
    - Developer Login
    - API Key
    - Documentation
    - Postman collection (not necessity but helpful)
    - Preferences of which services (already provided)
    - Terms of service to ensure use case does not breach
- Existing quotation process
    - Existing reference resources
    - Access to existing software
    - Any other relevant documentation not already provided
- Infrastructure
    - Countries we are to target (regulations and serving locations)
    - Login for cloud provider of choice
- App deployment
    - Apple Appstoreconnect account login for project
- Quotation
    - Any draft formulas
- Data
    - Data importance labeling
    - Retention periods


## 22. Drafted 3rd party service list

- Distance / Routing - Netpas
- Bunkers/Fuel - Tideform
- Vessel Data - Lloyds / Baltic 99
- Vessel Hire - Baltic Exchange / AXS Marine
- Weather - Coach
- Port costs - HarborLab
- Maps - Google 3D maps
- AI - OpenAI
- Communications - Whatsapp API / Twilio / Zoho CRM
- Document signing - Docusign


---

## Definitions

**MVP (Minimum Viable Product)**  
The first production-ready version of the application, containing core functionality required to generate and deliver pricing outputs (indications), validate user adoption, and support real-world commercial engagement.

**POC (Proof of Concept)**  
A limited implementation used to validate technical feasibility, core assumptions, and key components prior to full MVP development.

**API (Application Programming Interface)**  
A structured interface that enables the system to retrieve and exchange data with external services or platforms.

**Deterministic Pricing**  
A rule-based pricing approach where outputs are calculated using defined inputs, formulas, and assumptions, producing consistent and explainable results for identical inputs.

**AI (Artificial Intelligence)**  
Technology used to provide recommendations, explanations, or insights without altering deterministic calculations.

**Data Lake**  
A centralised storage system for raw and structured data, used for analysis, model improvement, and future platform capabilities.

---