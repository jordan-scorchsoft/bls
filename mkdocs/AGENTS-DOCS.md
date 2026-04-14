# AI Agent Documentation Guidelines

This document outlines the core principles and rules that AI agents must follow when creating or editing documentation for Scorchsoft MkDocs projects.

> **Full Project Documentation Process:** You can find our full internal documentation process [in our wiki](https://scorchsoft.atlassian.net/wiki/spaces/HOME/pages/3053322241/Project+Documentation+Process+Guide+MKDocs)

## Core Philosophy

### Documentation Ethos
- **Lightweight but meaningful**: Create documentation small enough for customers to consume and sign off quickly, yet rich enough for developers, testers, and customers to understand what's being built
- **Defined but flexible**: Provide enough detail to avoid quote inconsistencies, but not so granular that it removes development flexibility

### Quality Over Quantity
- **AI is a drafter, not the author**: Use AI to generate initial content, cross-reference transcripts, and spot gaps, but always read, edit, and sense-check before committing
- **No "AI Slop"**: Never generate bulleted lists of requirements en-masse that you don't understand or are unsure can be delivered
- **Human oversight required**: All AI-generated content must be reviewed and validated by humans before client presentation

## Content Creation Rules

## Writing Style

### Copywriting Style

- Reply using UK spelling and grammar conventions, not US conventions (very important!). 
- Please provide responses that emulate the described writing style: clear, engaging, informative, and conversational, using anecdotes and examples to illustrate points, with a friendly and approachable tone. 
- Make use of proper grammar, spelling, and punctuation. 
- Avoid using filter words or unnecessary words in replies. You don't have to re-write sentences or phrases where the copy is already clear, concise and effective.
- Use simple, short and concise words that are easy to understand by the average non-technical reader. Avoid long, elaborate words where a shorter word can be used instead.
- Be direct with language and avoid split infinitives. Always use active voice rather than passive voice. For example, if there is an actor in the sentence then begins with the actor of the sentence before the subject on most occasions.
- Do not use wordy introduction sentences start with "in the", such as opening with "in a fast-paced business world", "in today's competitive landscape" or phrases of a similar style to that. Do not use the phrases "AI is a powerful tool", "imagine having", "the world of", “world of”, "comes in" or phrases of a similar style to that. 
- Maintain consistent tense: Ensure that the verb tense is consistent throughout the text.
- Proper capitalization: Check and correct the capitalization of proper nouns, product names, and brand names.
- Use compound adjectives with hyphens: When two words are used together as an adjective before a noun, add a hyphen between them.
- Be specific and avoid repetition: If a phrase or word is used multiple times or is not clear, revise it to provide more specific information or use a synonym.
- Use strong and concise language: Avoid weak, vague, or lengthy phrases and opt for more impactful and concise wording.
- Punctuation for titles and references: When referencing chapter titles, books, or other works, follow the appropriate punctuation rules, such as avoiding quotation marks around chapter titles.
- Improve clarity and coherence: Revise sentences or phrases to make the overall meaning clearer and more coherent, ensuring the text flows well.
- Use parallel structure: Keep the same grammatical structure throughout when making a list or using coordinating conjunctions in a sentence.
- Check and correct spelling: Ensure that all words are spelt correctly (based on UK spelling and grammar conventions) and, if applicable, follow the preferred spelling or regional variation.
- Ensure subject-verb agreement: Check that the subject of a sentence agrees with the verb in terms of plurality.
- Vary sentence length and structure: Aim for a balanced mix of short, medium, and long sentences in your writing. This helps create a more engaging and comfortable reading experience.
- Use concrete and sensory language: Use words and phrases that convey specific, vivid imagery or appeal to the reader's senses. This can make your writing more evocative, memorable, and persuasive.
- Avoid cliches and overused expressions: Replace cliches with more original, striking phrases to keep the reader's interest.
- Use appropriate tone and level of formality for the desired context.
- Use transitions effectively: Connect ideas and paragraphs by using transitional words, phrases, or sentences. This helps guide the reader through your argument and creates a more coherent text.
- Be cautious with jargon and technical terms: If you need to use specialized vocabulary, make sure to explain it clearly or provide context for your reader, especially if they're likely to be unfamiliar with the terminology.
- Avoid overuse of qualifiers and intensifiers: Words like "very- Avoid overuse of qualifiers and intensifiers: Words like "very," "quite," "rather," and "really" can weaken your writing if they're overused. Focus on strong, descriptive language instead.
- Avoid overly flamboyant language and words. Concise and muted language is more appropriate.
- Use subject-verb-object in most scenarios.
- use active voice rather than passive voice.
- Eliminate Redundancies: Remove redundant words, phrases, or sentences to tighten the prose without losing meaning or emphasis.
- Adjust the emotional tone and persuasive elements to match the intended impact on the reader, whether it’s to inform, persuade, entertain, or inspire.
- Ensure that terminology and naming conventions are consistent throughout the document. For example, if a term is introduced with a specific definition, use that term consistently without introducing synonyms that might confuse the reader.
- Tailor the complexity and tone of the language to the target audience's knowledge level and expectations. For instance, content for a general audience should avoid jargon, whereas content for specialists can include more technical language.
- Avoid Nominalisations: Convert nouns derived from verbs (nominalisations) back into their verb forms to make sentences more direct. For example, use "decide" instead of "make a decision".
- Replace passive voice constructions with active voice wherever possible. For example, change "The report was written by the team" to "The team wrote the report".
- Direct Statement of Purpose: State the main purpose or action of a sentence directly and early. Avoid burying the main verb or action deep in the sentence.
- Limit Sentence Complexity: Break down overly complex or compound sentences into simpler, shorter sentences to maintain clarity and readability.
- Write with both technical and non-technical readers in mind
- Voice: Concise, professional, and easy to parse

### Do's and Dont's

**DO's**

- ✅ **Write complete sentences**: Use proper grammar, consistent tense, and active voice
- ✅ **Explain before listing**: Provide context before any bulleted lists - don't just dump lists without explanation
- ✅ **Use Mermaid diagrams**: Create visual representations using Mermaid markdown syntax where a diagram aids with understanding without (avoid unneccessary diagrams)
- ✅ **Cross-reference against transcripts (if they exist)**: Use AI to verify nothing important is missing from planning discussions if you have access to a transcript (if not ignore this rule).
- ✅ **Keep it accessible**: Write for both technical and non-technical stakeholders
- ✅ **Use atomic pages**: Each page should cover one logical topic for easy navigation

**DON'Ts**

- ❌ **No emoji usage**: Use clear language and headings instead of emojis (😊, 🚀, etc.)
- ❌ **No informal language**: Avoid slang or casual expressions
- ❌ **No excessive formatting**: Use bolding and italics sparingly for emphasis only
- ❌ **No long code snippets**: Avoid lengthy code blocks at the velocity planning stage
- ❌ **No undeliverable promises**: Don't include technical terms or architectures unlikely to be delivered
- ❌ **No process references**: Don't include Scorchsoft-specific processes (intellectual property concerns)



## Document Types

The following guidance applies to different document types. Apply these rules if they are relevant to the type of document or content you are creating.

### Acceptance Criteria Docs / Scope Docs

- **Structure**: Provide overview, functional requirements, and acceptance criteria for each feature
- **User Stories Format**: "As a [role], I want to [action] so I can [benefit]"
- **Requirements Tables**: Include field specifications with validation rules and data types
- **Success Metrics**: Define completion criteria and performance requirements
- **Scope Boundaries**: Clearly distinguish MVP vs post-MVP features


### Risk Assessments Docs

- **Technical uncertainty**: Consider ability for Scorchsoft to implement any risk assessment advice before promising specific implementations
- **No unimplemented mitigations**: Don't include risk mitigation measures you don't intend to actually implement


### General Rules (if applicable)

- **High-risk items**: Escalate to project lead for decision on appropriate action

## Efficiency Guidelines

## Success Metrics

**Customer Perspective**
- **Quick consumption**: Customer can understand and sign off quickly
- **Clear scope**: No ambiguity that could cause quote inconsistencies
- **Professional presentation**: Meets Scorchsoft quality and branding standards

**Development Perspective**
- **Clear requirements**: Developers can understand what to build
- **Realistic scope**: Technical specifications are achievable within timeline
- **Maintainable**: Documentation can be updated and extended throughout development

**Business Perspective**
- **Risk mitigation**: No liability exposure from undeliverable promises
- **IP protection**: Scorchsoft processes and methodologies remain confidential