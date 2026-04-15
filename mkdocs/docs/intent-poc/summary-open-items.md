# Intent Document – Open Items for Discussion

The following feedback points on `summary.md` were deferred from the direct amendment pass because they require discussion, clarification, or additional input before wording can be finalised. Line references are against the pre-amendment version of `summary.md`.

---

## 1. Administrative Panel scope (Line ~178, "Administrative panel")

**Feedback:** "Assume this is for RatePort access only and will be able to expand this as the project moves forward."

**To confirm:** Is the admin panel restricted to RatePort internal users for MVP-1? Any external admin access needed?

---

## 2. WhatsApp / communications platform (Line ~202, "View & respond to communications")

**Feedback:** "Need to review WhatsApp providers as part of their platform." Also flagged as a duplicate of the CRM-light note.

**To confirm:** Do we integrate WhatsApp Business API directly, or use a third-party comms platform (e.g. Twilio, Zoho)? Decision affects build scope and whether CRM-light includes inbox functionality.

---

## 3. AI scope and governance (Line ~215, "AI recommendations display" — Jordan to review)

**Feedback:** "We need to discuss what AI will do. Thinking is pricing indication and alternative pricing options. Other thoughts? Keeping in mind deterministic pricing is the foundation."

**Also (Line ~308):** "AI governance to be included and to be discussed in this living document."

**To confirm:**
- Agreed AI use-cases for MVP-1 (alternatives, explanations, summarisation, autocompletes, etc.)
- AI governance wording to be drafted jointly
- Jordan to review and propose

---

## 4. "Full automation of pricing optimisation" — Out of Scope (Line ~244)

**Feedback:** "We need to define this better and what it means."

**To confirm:** Precise definition of what "full automation" excludes (e.g. no auto-adjustment of margins based on ML feedback loop?).

---

## 5. Commercial Layer wording (Line ~290)

**Feedback:** "'This layer may be applied programmatically' — let's clarify this a bit more."

**To confirm:** How much of the commercial layer (risk, contingency, margin, customer-specific pricing) is automated vs human-in-the-loop in MVP-1.

---

## 6. Snowflake / data platform wording (Line ~315, "Proposed Technical Direction")

**Feedback:** "Let's put in your Snowflake wording and what you want to use it for."

**To confirm:** Jordan/Scorchsoft to draft the Snowflake section — intended role (data lake, analytics warehouse, ontology layer), and how it fits alongside the existing proposed relational DB + object storage.

---

## 7. Risks & Unknowns — examples requested (Lines 486, 488)

**Feedback:**
- "Complexity of pricing normalisation" → examples?
- "Performance challenges with multi-variable calculations" → example?

**To confirm:** Add concrete examples to each risk so readers can understand the mitigation need.

---

## 8. "Full configurability" wording (Line ~478, Assumptions)

**Feedback:** "'Users prioritise simplicity over full configurability' — what does this mean?"

**To confirm:** Rephrase to describe specifically which configuration options are being intentionally withheld from users in MVP-1.

---

## 9. Key Areas for Validation (Line ~529)

**Feedback:** "Let's review this on the call."

**To confirm:** Walk through section 16 jointly and agree final list.

---

## 10. Structured data extraction from PDFs (Line ~537)

**Feedback:** "Let's review and clarify if needed."

**To confirm:** Which PDF sources are in scope (tariffs, port costs, market reports), and whether extraction is human-assisted or fully automated for MVP-1.

---

## 11. Supporting info / resources required (Line ~621)

**Feedback:** "Across the document, recommend clarifying a few key product rules (even at a high level):
- When is a quote saved?
- Can users edit quotes after generation?
- When does a quote count toward usage?
- What triggers communication (e.g. WhatsApp / firm offer)?"

> Partially addressed via the new "Product Behaviour Rules (MVP-1)" block added under the Mobile Application scope. Remaining question: **Can users edit a generated quote, or must they regenerate?** — to confirm.

---

## 12. Traceability & Auditability cross-reference (Line ~601)

**Feedback:** "See wording in 8.1 'internal pricing review and audit review'."

**To confirm:** Whether section 20 should explicitly cross-link to the new Internal Pricing Review / Audit View subsection added under the Administrative Panel, or whether the audit wording belongs in section 8.1 (Pricing Governance Model).
