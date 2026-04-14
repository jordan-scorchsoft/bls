# Intent POC

## Overview

**Purpose**: To lay out an overview plan of intentions for the project, areas to explore before commitment, decisions to be made, validating technical viability

**Audience**: Client, PM, Lead, Developers

**Scope**: MVP-1

## Tech Jargon Key

- API = Application Programming Interface - A means to communicate with an external software service.

## Problem Statement

- Users without industry knowledge cannot establish costs of bulk freight easily
- Available options industry focused and not understanablle to layman
- Users do not know how to reduce costs of bulk shipments
- Current industy processes backwards and complicated
- Existing tools not simple to use
- Client need to offer simple sales channel
- Client need for ability to generate leads via utility
- All required data for costings currently fragmented

## Desired Outcome
A simple user friendly one stop shop tool to enable users of varying backgrounds to obtain cost estimates for bulk shipments, be advised on how costings can be reduced and to generate leads by opening communication channel following acceptance/receipt of quotation

## Scope

### Product Scope

**In scope**

- Quotation tool interface
- IOS Platform Application
- Administrative panel
- Basic Authentication
- Map embedding

**Out of scope**

### Technical Scope

**In scope**

- Architectural foundations
- Infrastructure foundations & configuration
- Automated deployments
- 3rd party API integrations

**Out of scope**

## Infrastructure/Architectural choicess

### Backend

#### Languages Considered

##### PHP

**Pros**
PHP is a very popular choice for Web/API/Portal development for a number of reasons, including

- Our primary stack, devs very familiar
- Popular
- Large community
- Large ecosystem
- Extensive documentation
- Extensive inbuilt functionalities
- Well established and has been around a while
- Numerous frameworks built to streamline development, providing tools, ready made components, ecosystems for various purposes

**Cons** 

- Not one of the fastest in processing speeds
- Not the language of choice for ultra high concurrency
- Data typing optional

##### Python

**Pros**

- Popular
- Large community
- Large ecosystem
- OpenAI tools built for Python first
- Language of choice for Machine Learning
- Numerous frameworks built to streamline development, providing tools, ready made components, ecosystems for various purposes

**Cons** 

- Known to be one of the slower languages
- Considered messy by some
- No data typing
- Depending on framework, can be quite a DIY language


##### Node

**Pros**

- Our devs have a lot of experience working with JavaScript & TypeScript (Though less so with node backends)
- Popular
- Large community
- Large ecosystem

**Cons**

- Data typing optional
- Not Object Oriented which leads to poorer code structure and architecture

##### Elixir

**Pros**

Elixir is great for large volumes of concurrent processes, ideal for applications that require realtime updates, collaberative tools (like google docs), live chats, IOT networks managing notifications from large volumes of devices.

**Cons** 

- Not Object Oriented which leads to poorer code structure and architecture
- New ish language
- Not as common as other options considered

### Frontend


## System Components

**Infrastructure**

- Serverless Web Server Container (Nginx)
- Serverless Web Application Container
- Serverless Job Processing Application Container
- Relational Database Service (RDS)
- Cache Management System (Elasticache)

**Backend**

- Internal API
- Administrative Panel
- Function & Compute

**Data**

- Relational Database
- Simple Data Lake (s3)
- Object in memory storage

**Frontend**

- Expo/React Native Mobile Application built primarily for IOS
- State management library

**Monitoring**

- Sentry Monitoring Platform
- Service uptime monitor
- Custom built external API monitoring


## High Level Approach

### Architectural Principles

#### Testing

We will be strictly following Test Driven Development (TDD), which means that for each task/feature, before begining work, we will be first deciding the acceptance criteria of that particular area, consider any potential inaccuracies of unexpected events, we will then create Unit Tests based on this, which we run once the feature work is done, to validate that it works as anticipated and is prepared for different scenarious and usages. This reduces likelihood of bugs, increases robustness, and ensure all features are still functional and compatible with separately developed features throughout the software lifecycle

#### External Service Interactions

The system will comprise of numourous external API's, therefore the suggested architectural foundational approach proposed around this will be to generalise all external services and dependencies. We will not build anything around one particular platform and will view and build them in a generalistic way. 

For example we will not be treating WhatsApp communications as WhatsApp communications, but 'Instant Messages', we will not build our API interactions for Netpas but for any potential provider. We will utilise interfaces/abstractions to control each external service component, ensuring they all have common functions. 

This way, if for any reason an external API needs to be replaced, there will be much less friction.

We will also dictate the data structure, formats and casing. We will achieve this through utilisation of data adapter components. These adapters will accept the structure and format of the data provided by a defined third party service, and will translate it to a structure that we will dictate. Therefore no matter where the data came from, it will be always stored and served in the same predictable structure.

## Research and development

There are some aspects of this projects that will require research, this includes:

**External API's**

- Validating that each external API can provide us the information that we need
- Validating that each external API has terms compatible with our use case
- Validating documentation & support quality
- Assessing costings for compatibility with anticipated margins

## Early foundational decisions

- Data retention policies
- Data importance labeling


## User Flow / Journey

1. User purchases app
2. User registers
3. User starts new quote
4. User provides parameters
5. Initial quote provided with AI annotations on opportunities for cost saving
6. User makes changes to parameters based on AI suggestions
7. User recieves revised quote
8. User accepts quote
9. WhatsApp conversation initiated
10. Handoff to client for sales closure

# Assumptions

- External APIs provide reliable and consistent pricing data
- Pricing data can be normalised into a common structure
- Users are willing to input sufficient detail for accurate estimates
- API costs allow for profitable margins

# Risks and unknowns

- External APIs may not provide complete or accurate data
- Rate limits could impact real-time quoting
- Data normalisation may be more complex than expected
- Cost aggregation logic may produce misleading estimates
- Performance issues with large dataset calculations

# Validation Plan

- 


# Dependencies





---

[← Back to API Reference](reference.md){ .md-button } 