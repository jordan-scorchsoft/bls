# Intent Document – Spectrum POC (MVP-1)

---

## 1. Overview

**Purpose**  
To define the intent, direction, and key considerations for the initial Proof of Concept (POC) of the Spectrum project. This document outlines the problem space, proposed solution, areas requiring validation, and early technical thinking prior to full commitment.

**Audience**  
Client, Product Manager, Technical Lead, Developers

**Scope**  
Minimum Viable Product (MVP-1)

---

## 2. Product Intent

The goal of this project is to deliver a **simple, user-friendly platform** that enables users to:

- Obtain **instant cost estimates** for bulk freight shipments  
- Understand **how pricing is constructed**  
- Identify **opportunities to reduce costs**  
- Generate **qualified leads and follow-up conversations**

This is not just a quoting tool, but a **pricing intelligence platform** that simplifies a complex, fragmented industry process.

---

## 3. Problem Statement

- Users without industry expertise struggle to estimate bulk freight costs  
- Existing tools are designed for industry professionals and are not accessible to general users  
- Pricing is influenced by many variables (routes, cargo, timing, etc.), making it difficult to calculate manually  
- Current processes are fragmented, manual, and inefficient  
- There is no simple, unified tool for obtaining and understanding freight pricing  
- The client lacks a streamlined digital channel for:
    - generating leads  
    - engaging potential customers  
- Required data for pricing is distributed across multiple systems and providers  

---

## 4. Desired Outcome

A **single, intuitive platform** that allows users to:

- Input minimal shipment details  
- Receive an **instant price estimate**  
- View a **clear breakdown of costs**  
- Understand **alternative options to reduce pricing**  
- Receive a **formal quote via email or WhatsApp**  
- Initiate communication with the client following quote generation  

---

## 5. User Journey (MVP-1)

1. User accesses the application  
2. User inputs key shipment data (minimal required fields)  
3. System generates an **instant price estimate**  
4. User receives:
    - Price estimate  
    - Cost breakdown  
    - Alternative pricing scenarios  
5. Quote is delivered via **email or WhatsApp (PDF format)**  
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
→ **Quickly determine the cost of moving goods**

---

## 7. Scope

### In Scope (MVP-1)

**Product**
- Quotation tool interface  
- Instant pricing engine  
- PDF quote generation  
- Email / WhatsApp delivery  
- Basic lead capture  

**Technical**
- Architectural foundations  
- Infrastructure setup & configuration  
- Automated deployments  
- Backend API  
- Administrative panel (basic)  
- Authentication (basic)  
- External API integrations  
- Map embedding  

---

### Out of Scope (MVP-1)

- Contract execution / booking system  
- Advanced negotiation workflows  
- Full CRM system  
- AI chatbot interface  
- KYC automation  
- Advanced analytics / reporting  
- Full automation of pricing optimisation  

---

## 8. Core Concept: Pricing Engine

At the heart of the system is a **multi-variable pricing engine** that:

- Aggregates data from multiple external APIs  
- Normalises all data into consistent formats  
- Calculates pricing based on key variables such as:
    - distance  
    - cargo type  
    - time (loading/discharge)  
    - fuel costs  
    - port costs  

All calculations ultimately resolve into:

> **Time (days) and Volume (tonnage)**

The system will also generate:

- Base pricing  
- Alternative pricing scenarios (e.g. cost-saving options)

---

## 9. System Components

### Infrastructure
- Serverless Web Server (Nginx)  
- Serverless Application Containers  
- Job Processing Container  
- Relational Database (RDS)  
- Cache System (ElastiCache)  

---

### Backend
- Internal API  
- Administrative Panel  
- Compute Functions  

---

### Data
- Relational Database  
- Object Storage (S3 Data Lake)  
- In-memory caching  

---

### Frontend
- Mobile Application (Expo / React Native – iOS first)  
- State Management  

---

### Monitoring
- Sentry  
- Uptime Monitoring  
- External API Monitoring  

---

## 10. High-Level Approach

### Architectural Principles

#### 1. Test-Driven Development (TDD)
- Define acceptance criteria before development  
- Build unit tests prior to implementation  
- Ensure robustness and minimise regression issues  

---

#### 2. External Service Abstraction
- Treat all integrations generically (not platform-specific)  
- Use interfaces and abstractions  
- Allow easy replacement of providers  

---

#### 3. Data Normalisation
- All external data is transformed into a consistent internal format  
- Use adapter layers to standardise structure and casing  
- Ensure predictability across all data sources  

---

## 11. Design Principles

- Simplicity over complexity  
- Minimal required user input  
- Fast, responsive experience  
- Progressive disclosure of complexity  
- Transparency in pricing  
- Flexibility for future expansion  

---

## 12. Success Metrics

- Quote generation completion rate  
- Time to generate quote  
- Lead conversion rate (quote → enquiry)  
- Accuracy vs real-world pricing  
- User feedback on pricing accuracy  
- Engagement via follow-up channels  

---

## 13. Assumptions

- External APIs provide reliable and usable data  
- Users can supply minimum required inputs  
- Default values can be used where data is missing  
- Initial pricing can be indicative (not exact)  
- Users prioritise simplicity over full configurability  

---

## 14. Risks & Unknowns

- External API limitations (data quality, rate limits, cost)  
- Complexity of pricing normalisation  
- Risk of inaccurate estimates impacting trust  
- Performance under multi-variable calculations  
- User misunderstanding of indicative vs final pricing  

---

## 15. Feedback & Learning Loop

The system will evolve through continuous feedback:

- User feedback on pricing accuracy  
- Comparison against market quotes  
- Internal review of discrepancies  
- Gradual refinement of pricing logic  

Future iterations may include:
- Automated optimisation models  
- AI-assisted pricing adjustments  
- Data-driven insights  

---

## 16. Research & Validation

Key areas requiring validation:

### External APIs
- Data availability and completeness  
- Compatibility with use case  
- Documentation and support quality  
- Cost vs margin viability  

---

## 17. Validation Plan (POC)

- Integrate limited set of APIs (initial pricing inputs)  
- Generate test quotes using known scenarios  
- Compare outputs against real-world pricing  
- Gather feedback from early users  
- Validate:
    - accuracy  
    - performance  
    - usability  

---

## 18. Early Foundational Decisions

- Data retention policies  
- Data classification and importance  
- Hosting strategy (region, compliance)  
- Future extensibility of architecture  

---

## 19. Glossary

- **API** – Application Programming Interface; enables communication with external systems  

---