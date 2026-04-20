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

The Spectrum platform is intended to provide a **simple, user-friendly solution** for estimating bulk freight costs.

The platform aims to:

- Simplify complex freight pricing for non-experts  
- Provide transparency into how pricing is constructed  
- Offer alternative options to reduce costs  
- Act as a lead generation and engagement tool  

This is not just a quotation tool, but a **pricing intelligence platform** designed to replace fragmented, manual, and opaque processes with a unified experience.

While MVP-1 focuses on pricing, Spectrum is intended as the entry point into a broader chartering lifecycle platform, which will expand to include booking, contract management, and voyage execution in future phases.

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

- Input minimal shipment details  
- Receive an instant price estimate  
- Understand how pricing is constructed  
- Explore options to reduce costs  
- Receive a structured quote (PDF via email or WhatsApp)  
- Initiate communication with the client  

The platform should serve both as a **pricing tool** and a **lead generation channel**.

All pricing outputs are indicative and intended to support early-stage decision making. They are not binding commercial offers and may be subject to change based on contractual terms, market conditions, and further validation.

---

## 5. User Journey (MVP-1)

1. User accesses the application  
2. User inputs key shipment data (minimal required fields)  
3. System generates an instant price estimate  
4. User receives:
    - Price estimate  
    - Cost breakdown  
    - Alternative pricing scenarios  
5. Quote is delivered via email or WhatsApp (PDF format)  
6. User may:
    - Accept  
    - Ignore  
    - Provide feedback  
    - Initiate conversation  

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
- Instant pricing engine  
- PDF quote generation  
- Email / WhatsApp delivery  
- Basic lead capture  

---

### Technical Scope (MVP-1)

Implementation within MVP-1 will prioritise core functionality, with advanced capabilities introduced incrementally where they provide clear value.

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

- Generation of PDF quotes
- External service utilisation & interactions ([Draft provider list](#21-drafted-3rd-party-service-list))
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

    - External communication services (Providers TBC):

        - WhatsApp Message conversation initiation
        - SMS outgoing communications
        - Email outgoing communications
        - Incoming communication routing tbc depending on direction of communication management

    - Artificial intelligence services

        - Completions API (OpenAI Drafted)

##### Administrative panel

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

- List quotes
    - List view
    - Single view
        - User inputs
        - Quotation
            - Cost breakdown
            - Options provided
        - Activity log

- View & respond to communications (To be explored, if communication platform management not a better option)

##### Mobile Application

- Architectural design foundations
- Visual design/style foundations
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
- Full automation of pricing optimisation  

---

## 8. Core Concept: Pricing Engine

At the core of the platform is a **multi-variable pricing engine**.

The system is intended to:

- Aggregate data from multiple external APIs  
- Normalise all inputs into consistent formats  
- Calculate pricing based on key variables such as:

    - distance  
    - cargo type  
    - time (loading/discharge)  
    - fuel costs  
    - port costs  

All calculations are expected to resolve into:

> Time (days) and Volume (tonnage)

The engine should support:

- Base pricing estimates  
- Alternative pricing scenarios to help reduce costs  

Initial implementation will prioritise:

- Simplicity  
- Speed  
- Indicative accuracy over precision  

The pricing model is expected to evolve over time through data collection and feedback. This evolution is expected to be supported by retained historical data and feedback-driven refinement.

Initial outputs are expected to provide indicative pricing within a reasonable tolerance, sufficient to support early-stage decision making rather than final contractual pricing.

**Commercial Layer (Post-Calculation)**

In addition to base pricing, the system will support a commercial adjustment layer, which may include:
- Risk and contingency adjustments
- Margin / markup considerations
- Customer-specific pricing adjustments

This layer may be applied programmatically or through human oversight, and is expected to evolve over time.

Initial implementation may apply simplified or fixed adjustments, with increasing sophistication introduced in later phases.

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

AI is used strictly as a decision-support tool and not as an autonomous pricing mechanism.  ￼


---

## 9. Proposed Technical Direction (Subject to Validation)

The following represents an initial technical direction and may evolve based on validation findings.

### Infrastructure

- Serverless web server (e.g. Nginx)  
- Serverless application containers  
- Background job processing container  
- Relational database service  
- Cache management system  

---

### Backend
- Internal API  
- Administrative panel  
- Compute functions  

---

### Data Management Microservice
- Independent service to manage adding data to the data lake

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
- Assumptions will be clearly communicated to the user
- Users may optionally refine inputs to improve accuracy

This approach balances speed and usability with pricing accuracy. 

#### Explainability by Design
All pricing outputs must be explainable and transparent.

This includes:
- Clear breakdown of cost components
- Identification of contributing data sources
- Disclosure of assumptions and defaults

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

---

## 12. Success Metrics

- Quote generation completion rate  
- Time to generate quote  
- Lead conversion rate (quote to enquiry)  
- Accuracy compared to real-world pricing  
- User feedback on pricing usefulness and clarity  
- Engagement via follow-up channels  
- User feedback on quote accuracy (e.g. too high / too low signals)
- Frequency of pricing adjustments based on feedback
- Engagement with alternative pricing scenarios

---

## 13. Assumptions

- External APIs provide sufficient and reliable data  
- Users can supply the minimum required inputs  
- Default values can be used where data is incomplete  
- Initial pricing can be indicative rather than exact  
- Users prioritise simplicity over full configurability  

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
- Structured data extraction from PDF's where data not available as structured data from API endpoints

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

---

## 20. Data Strategy & Retention

The system will be designed to support structured data retention, traceability, and future analytical capabilities, without requiring full implementation of all components within MVP-1.

Key principles:

**Foundations for Data Retention**

- System designed to enable storage of key inputs and outputs involved in pricing calculations
- Includes consideration for external API responses, transformed datasets, and generated quotations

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
The initial version of the product containing only core functionality required for validation.

**POC (Proof of Concept)**  
A limited implementation used to validate feasibility and assumptions.

**API (Application Programming Interface)**  
A service that allows the system to retrieve or send data to external platforms.

**Deterministic Pricing**  
A pricing approach based on fixed, rule-based calculations that produce consistent outputs for identical inputs.

**AI (Artificial Intelligence)**  
Technology used to provide recommendations, explanations, or insights without altering deterministic calculations.

**Data Lake**  
A storage system for raw and structured data used for analysis and future processing.

---