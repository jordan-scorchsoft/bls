# Research & Development

**Purpose**: This document is to outline the planned research and development categories and items, what we are looking to assess, and the outcomes.

## Current process analysis

Requirements for research:

- A copy of any existing software (and licence if terms don't permit sharing)
- Login credentials for web services
- Spreadsheets & PDF's that have not already been provided

To investigate in more depth the current process of obtaining a quote to get a deeper understanding and feel of the overall process, as well as to see the shortcomings of it, potential areas to improve


## Snowflake

Requirements for research:

- An account
- Billing activated
- Login credentials
- Services we will be investigating to be enabled or to provide us a role that enables us to do so (we can't do anything that requires signing terms and conditions on your behalf)

### Viability checks

To assert the viability of the proposed features, ensuring that they will be beneficial to the project, over custom built solutions and add value. Features that we believe at this stage look promising.

- External service ingestion & Caching
- Data lake management layer
- Utilising marketplace integrations


To investigate the potential of the following services, that we consider may be helpful but not as important as items in the first section. More exploratory than validation

- Cortex AI

### Implementation specifics

To investigate how we would integrate snowflake with the internal backend service and how interactions would be managed

### Cost assessment

To obtain ballpark estimate projection of costings to utilise select services provided by Snowflake


## Infrastructure validation

Requirements for research:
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

## Communication service validation

Requirements for research(for both proposed providers):

- An account
- Billing activated
- Login credentials
- Services we will be investigating to be enabled or to provide us a role that enables us to do so (we can't do anything that requires signing terms and conditions on your behalf)

Providers:

- Twilio
- Zoho

To assess:

- Which provider is better value for money
- Which provider offers the flexibility we will need for the future
- Which provider will be best to integrate with our platform in terms of relationship with quotes
- Which platform is more feature rich (where features may be relevant now or in the future)

Approaches to assess:

- Custom made communication interface
- Ready made CRM

## External services & Data sources

Requirements for research: Samples of any files to be ingested in the process

### CSV data (and optionally PDF data)

To assess provided CSV's for:

- Consistency
- Data types
- Potential import issues
- Establish means of import
    - Manual upload
    - Automated file pulling (from ftp server or api)
- Whether CSV's are generated to a schedule

### Data services

Requirements for research for each provider:

- An account
- Billing activated (may not be needed as some provide free developer access)
- Login credentials (An api key would be suffice, but would be good for assessing the platform)
- An API key or account credentials with the ability to create a key
- Services we will be investigating to be enabled or to provide us a role that enables us to do so (we can't do anything that requires signing terms and conditions on your behalf)


For each external data service we will be assessing the following:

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

The services categories that we will be assessing are as follows:

- Geocoding service (address to coordinates)
- 

The providers we will be assessing are as follows:



### Visual maps services

Requirements for research:

- An account
- Billing activated (google services often have a free tier but still require payment info)
- An API key or account credentials with the ability to create a key (key must have permission to use specific service if google)


Provider:
- Google 3d maps proposed

To validate:

- Visual map provider is supported worldwide and does not only support specific countries or regions
- Cost per map render
- Performance in regards to rendering 3d visuals as can be resource intensive
- Ability to embed visual maps in React Native Application
- Map visual annotation abilities
    - Markers
    - Routes
    - Locations

### Autocomplete source proposals/selection

Requirements for research: Any sources of preference, whether plugs would be preferred for any input type

- To establish whether inputs that provide users autocomplete selections need to be provided by
    - External API Sources
    - Plugs/Fixed Values
    - Flexible Plugs changeable by administrators


### AI completions

Requirements for research:

- An account
- Billing activated
- Login credentials (An api key would be suffice, but would be good for assessing the platform)
- An API key or account credentials with the ability to create a key
- Services we will be investigating to be enabled or to provide us a role that enables us to do so (we can't do anything that requires signing terms and conditions on your behalf)

With OpenAI drafted as the AI provider of choice (this can still be used if we co down the Snowflake Cortex route), which seems a safe choice, we can investigate:

- Which model would best serve our purpose
- Any limitations around data processing and outputs (volume, formats)
- Cost per call of proposed model(s)
- Multiple test runs providing quote data and requesting optimisation suggestions, recording outputs and assessing guardrail effectiveness, output consistency and quality

We can explore other AI providers such as Anthropic or Google if needed

## Data design

### Database Schemas
To draft relational database schemas and create diagrams with proposed data structures.

### Software level architecture design
To explore and draft file structures, design patterns, rules for codebase

### Data interactions
To create a diagram to illustrate how each component of the system will be interracting with data services, both internal and external

## Cost assessments (CAPEX & OPEX)

- Forcast month by month cost of infrastructure (Will be a ballpark as very hard to predict without actual implementation and real usage to sample)
- For external services:
    - Costs per call/use for external service
    - Fixed costs
    - Monthly costs

- Obtain potential average cost per quotation based on syncronous external service utilisation costs
    - This might be something we do live API calls for just to benchmark the worst cost, but we will be caching so this will heavily reduce costs
    - We can forecast costs in scenarios where we will be pulling and caching on a schedule


The above would be our goals, but noting in some areas like infrastructures it won't be possible to give exact figures, just guidance.

Development costs will be provided in the sprint breakdown quote separately.

## Minimal quotation prototype (Optional)

To create a barebones function to create a quotation using chosen data sources/plugs.

This would involve:

- Creating a function to connect to each external source programatically
- Adding plug values
- Creating a function that takes an input of parameters/options, provides a single numeric output
- Minimial interface, either unstyled web based component or command line interface

This could help us catch any fundamental issues early.




---

[← Back to Risk Management](risk-management.md){ .md-button } 