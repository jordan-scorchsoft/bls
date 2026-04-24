# Research & Development

**Purpose**: This document is to detail areas of research, specifically for areas that affect foundations, big early decisions, project direction.

**Scope**:

To only spend time where truly necessary to:

- Ensure fundamental requirements can be met
- Answer important questions
- Remove doubt
- Validate viability / alignment
- Flag critical blockers / technical viability issues
- Assess external sources for appropriateness, reliability, quality, cost

**Goal**:
Goal is to execute MVP 1 timely, on - under budget, with review of any red flags for future MVP 2, 3 and 4 as per SRS.

**Time limit**:
All tasks involved will be quoted in output units, and broken down in sprints which can be given timeframes


## Quotation Fundamentals

### Priority
Pre-MVP1 - We can focus purely on a draft plan and minimal validation of concepts

### Administrative pricing controls

To assess means of controlling pricing inputs and assumptions, the ability to make alterations to the cost components when needed, potential ability to switch data sources.

#### Desired outcome: 
To break down what elements of the quotation process will be technically viable to make changes to without code level changes.

### Pricing audits

#### Desired outcome:

- Extablish how we will store traceable historic quotes and the pricing components/variables used to generate these
- How we will present price breakdowns with their components

### Current process analysis

#### Requirements for research:

- A copy of any existing software (and licence if terms don't permit sharing)
- Login credentials for web services
- Spreadsheets & PDF's that have not already been provided

To investigate in more depth the current process of obtaining a quote to get a deeper understanding and feel of the overall process, as well as to see the shortcomings of it, potential areas to improve

##### Desired outcome: 
High level of understanding around existing process


### Quotation formula draft

##### Desired outcome: 
To plan, lay out, demonstrate and validate the core quotation formula to validate proof of concept for core engine utilising data obtained from external services, spreadsheet data, plugs.


## Snowflake

### Priority
- Pre MVP 1 - Data lake storage and management, data ingestion/caching/serving, marketplace usage for external sources
- Optional/During/Post Pre MVP - Precomputing calculations & Cortex AI adoption

### Requirements for research:

- An account
- Billing activated
- Login credentials
- Services we will be investigating to be enabled or to provide us a role that enables us to do so (we can't do anything that requires signing terms and conditions on your behalf)

### Viability checks

To assert the viability of the proposed features, ensuring that they will be beneficial to the project, over custom built solutions and add value. Services that we believe at this stage look promising:

- **Data lake + storage layer** — unified data platform and management layer, utilising cloud platform storage (e.g. S3) for actual storage. Replaces the need for a separate custom data management microservice.
- **Data ingestion + transformation** — pulling in, normalising, sanitising, and transforming external API data via Snowflake pipelines (Snowpipe, SQL / Snowpark). Provides a consistent internal data layer.
- **Historical data / audit storage** — storing time-based data, audit trails, and pricing history. Snowflake's time travel and versioning capabilities support traceability and auditability requirements.
- **Snowflake Marketplace** — access to shared datasets and data provider integrations

To investigate the potential of the following services, that we consider may be helpful but not as important as items in the first section. More exploratory than validation:

- **Precomputing calculations** (e.g. pricing via scheduled jobs / incremental pipelines)
- **Snowflake Cortex AI** — utilising LLMs (OpenAI, Anthropic, etc.) to analyse and query data inside the Snowflake platform. Strongest when data lives within Snowflake; not a full replacement for general-purpose AI APIs.

### Implementation specifics

To investigate how we would integrate snowflake with the internal backend service and how interactions would be managed

### Cost assessment

To obtain ballpark estimate projection of costings to utilise select services provided by Snowflake

#### Desired outcome: 
To recommend or not recommend adopting highlighted Snowflake products based on:

- Value added
- Cost
- Risks
- Best for purpose

## Infrastructure validation

### Requirements for research:
- Any preferences around service providers
- Initial and potential countries/regions to be served

To assess compatibility of draft system architecture

To create an architectural diagram of system components

Specifically looking to validate each component:

- Is well purposed for all use cases
- Enables scalability
- Will provide a long term solution
- Is cost effective
- Will ensure fast responses
- Is well maintained and supported

Assessing server architecture:

- Single virtual server
- Autoscaling virtual server replicas
- Serverless

Desired outcome: To have a concrete architectural specification to proceed with building

## External services & Data sources

#### Priority
Essential for MVP-1 - Viability of sources and permitted usage could shape foundations

### Requirements for research: 
Samples of any files to be ingested in the process

### CSV data (and optionally PDF data)

To assess provided CSV's for:

- Consistency
- Data types
- Potential import issues
- Establish means of import
    - Manual upload
    - Automated file pulling (from ftp server or api)
- Whether CSV's are generated to a schedule

Desired outcome: Advise viability of using provided spreadsheets as data sources

### Data services

#### Requirements for research for each provider:

- An account
- Billing activated (may not be needed as some provide free developer access)
- Login credentials (An api key would be suffice, but would be good for assessing the platform)
- An API key or account credentials with the ability to create a key
- Services we will be investigating to be enabled or to provide us a role that enables us to do so (we can't do anything that requires signing terms and conditions on your behalf)


#### For each external data service we will be assessing the following:

- Technology used
    - Modern like REST or GraphQL preferable
- Cost per call
    - How this is measured will depend on the cost model, ie token based or inclusive monthly subscription
- Speed of response
    - less than 1.5s ok, less than 1s good, less than 0.5s ideal
- Data quality
    - Predicatable structure
    - Well typed (ie integer types for numbers to be used in calculations)
    - No special characters or evidence of scraped data
    - Quality from human perspective
    - Ontology readiness
- Data inclusiveness
    - Whether a single source can provide most of all of what we need for that area
    - Whether we would have to do any post processing to get the data we need
- Documentation Quality
    - Whether there is a large volume of documentation
    - Whether all endpoints have:
        - Documented parameters
        - Example request bodies and parameters
        - Example responses
    - Documentation appears to be maintained
- SDK's/Ready made integrations for our propose architecture (may not make a difference if we use snowflake to ingest, but we can also check for compatibility with Snowflake)
- Uptime guarantees and any warranties provided
- Platform (Admin panel)
    - Usage stats
    - Billing stats
    - Support system
- Terms of service alignment with use case
    - Allows for caching
    - For commercial use case (Not research only)

#### Quote price component external service providers to review

- Distance / Routing - Netpas
- Bunkers/Fuel - Tideform
- Vessel Data - Lloyds / Baltic 99
- Vessel Hire - Baltic Exchange / AXS Marine
- Weather - Coach
- Port costs - HarborLab

#### Desired outcome: 
To confirm that the provider is fit for purpose, outputting a details of findings for each source and to make recommendations on usage

### Visual Map Provider

#### Priority 
Non essential for MVP-1 - Can quote generalistically for a maps implementation, though to note that 3d maps may have additional complications that a 2d map would not such as user device requirements to handle. Maps, markers and routes are common map service features, though the exact visual customisations can have viability aspects.

#### Requirements for research:

- An account
- Billing activated (google services often have a free tier but still require payment info)
- An API key or account credentials with the ability to create a key (key must have permission to use specific service if google)

Provider:
- Photorealistic 3D Maps

To validate:

- Visual map provider is supported worldwide and does not only support specific countries or regions
- Cost per map render
- Performance in regards to rendering 3d visuals as can be resource intensive
- Ability to embed visual maps in React Native Application
- Map visual annotation abilities
    - Markers
    - Routes
    - Locations

#### Desired outcome: 
To confirm that the provider is fit for purpose and can enable us to implement visual map based features optimally

### External data caching strategies

#### Priority 
Pre MVP-1 - Foundational decisions

- Whether caching is viable for a data category/type
    - Freshness requirement
    - TOS alignment with caching for service 
- Frequency of caching recommended
- Storage method of caching for data type
    - Database
    - In memory

#### Desired outcome: 
To assign a caching strategy for each data category / component

### Data availability / external service disruption handling

#### Priority 
Could be skipped, assumptions made and clarifications made as we go along

Define fallback behaviour for each source/data category
    - Whether fallback plugs appropriate
    - Staleness policy limit
    - Define critical sources where quote should not be completed when not available

#### Desired Outcome: 
For each data source / cost component externally sourced to detail a fallback procedure for service unavailability

### Autocomplete source proposals/selection

#### Requirements for research: 

#### Priority
Not essential for MVP-1 - we can work this out as we go along

Any sources of preference, whether plugs would be preferred for any input type

#### Desired Outcome: 
To establish sources for autocomplete inputs by
    - External API Sources
    - Plugs/Fixed Values
    - Flexible Plugs changeable by administrators


### AI completions

#### Priorit
- Essential for MVP - Providing cost of proposed first mode (cost per call)
- Apart from costing: Not essential for MVP-1 - can be skipped if desired and proceed with OpenAI, experimenting with models during development

#### Requirements for research:

- An account
- Billing activated
- Login credentials (An api key would be suffice, but would be good for assessing the platform)
- An API key or account credentials with the ability to create a key
- Services we will be investigating to be enabled or to provide us a role that enables us to do so (we can't do anything that requires signing terms and conditions on your behalf)

#### Provider choice

With OpenAI drafted as the AI provider of choice (this can still be used if we co down the Snowflake Cortex route), which seems a safe choice, we can investigate:

- Which model would best serve our purpose
- Any limitations around data processing and outputs (volume, formats)
- Cost per call of proposed model(s)
- Multiple test runs providing quote data and requesting optimisation suggestions, recording outputs and assessing guardrail effectiveness, output consistency and quality

We can explore other AI providers such as Anthropic or Google if needed

#### Viability of pricing provided directly by AI
To investigate the reliability, accuracy of allowing AI to provide cost components or full quotes rather than acting only in an advisory role

#### Desired outcome: 
Recommendation of provider and model for AI, prompt and response samples

## Cost assessments (CAPEX & OPEX)

#### Priority
Pre MVP-1

- Forcast month by month cost of infrastructure (Will be a ballpark as very hard to predict without actual implementation and real usage to sample)
- For external services:
    - Costs per call/use for external service (quote data providers, AI service provider)
    - Fixed costs
    - Monthly costs

- Obtain potential average cost per quotation based on syncronous external service utilisation costs
    - This might be something we do live API calls for just to benchmark the worst cost, but we will be caching so this will heavily reduce costs
    - We can forecast costs in scenarios where we will be pulling and caching on a schedule


The above would be our goals, but noting in some areas like infrastructures it won't be possible to give exact figures, just guidance.

Development costs will be provided in the sprint breakdown quote separately.

### Desired outcome:

To provide estimated costs for architechture, external services, estimated cost per quote

---

[← Back to Risk Management](risk-management.md){ .md-button } 