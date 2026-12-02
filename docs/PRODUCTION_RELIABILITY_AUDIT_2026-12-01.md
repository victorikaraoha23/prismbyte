# Prismbyte — Production Reliability Audit & Consolidation Standard

**Audit date:** 2026-12-01  
**Repository:** `victorikaraoha23/prismbyte`  
**Website:** https://prismbyte.site  
**Automation:** n8n project containing Prismbyte WF-01 and WF-99  
**Purpose:** Establish one repeatable content, image, quality, approval and publishing contract across the website and automation handoffs.

> This document records the state observed during the audit. It is not a claim that every remediation below has been implemented. No production workflow was activated, deactivated, or published as part of this audit.

---

## 1. Executive assessment

Prismbyte has a capable end-to-end publishing architecture. WF-01 already covers topic discovery, evidence collection, writing, independent editorial QA, image generation and visual QA, affiliate enrichment, Telegram review, publication guards, GitHub commits, Cloudflare deployment verification, live URL verification and rollback.

The main reliability issue is not the absence of features. It is configuration drift and inconsistent contracts between stages:

1. The active production workflow and latest saved draft are different versions.
2. The daily discovery trigger has an empty interval configuration and no successful end-to-end scheduled discovery run was established from the sampled execution evidence.
3. Manual test runs exposed failures in research tool arguments, article metadata normalization, prompt validation and image relevance.
4. The site content schema and automation's stronger pre-publication requirements are not fully aligned.
5. Error handling records failures, but the shared handler does not currently provide an external alert.
6. Eleven Activepieces flows are disabled and unpublished; they must not be treated as live production dependencies.

**Overall assessment:** strong functional foundation; production reliability is not yet proven end-to-end. Keep the existing architecture, consolidate duplicated rules, and promote changes only through isolated tests and explicit release gates.

## 2. Audited system inventory

### 2.1 Website

The GitHub repository README identifies the site as an independent editorial publication for solo founders and small online businesses, focused on AI/SaaS, automation and troubleshooting.

Observed stack and controls:

- Astro 7, TypeScript and Astro Content Collections.
- Cloudflare Workers with static assets.
- Article content under `src/content/articles/`.
- Node.js test runner configured through `npm test`.
- Cloudflare configuration in `wrangler.jsonc`.
- Central site/category metadata in `src/data/site.ts`.
- Affiliate registry in `src/data/affiliates.ts`.
- Affiliate and newsletter request handling in `src/workers/affiliate-router.ts`.

The content schema in `src/content.config.ts` defines the canonical categories as `ai-saas`, `automation` and `troubleshooting`. It currently permits optional featured-image fields and defaults `sources` to an empty array. The production automation applies stricter requirements before review and publication.

### 2.2 n8n production automation

**WF-01:** `YhQxRkC3JnIZGHJz` — Prismbyte Autonomous Content Research & Publishing.

- 190 nodes in the current workflow definition.
- Active in n8n.
- Includes discovery, research, writer and QA fallbacks, image generation, affiliate matching, Telegram review, publication and rollback paths.
- Workflow timezone is `Africa/Lagos`.
- Workflow-level error handler is configured as WF-99.

**WF-99:** `H4RRkVb2YuCVgaKu` — shared production error handler.

- Receives n8n Error Trigger events.
- Normalizes and persists error events in the shared workflow-events table.
- Correlates failures to content requests and updates the request's last-error field.
- No external alert/notification node was present in the inspected workflow.

**Editorial Benchmark:** `og0ruuzKJobycldT`.

- Inactive and isolated from publication side effects.
- Suitable as a test environment after its inputs and expected outputs are standardized.

**Legacy production backup:** `2MGqPJouFSmjQ0nf`.

- Inactive rollback copy.
- Preserve until the replacement release has passed production verification.

### 2.3 Activepieces

The current Activepieces project contains eleven flows. All eleven were returned as `DISABLED` and `published: false`. They are not currently operational dependencies for the content publishing path.

---

## 3. Verified findings

### P0 — Daily discovery schedule is not proven operational

The WF-01 node named `Daily Autonomous Discovery Schedule` has the observed configuration:

```json
{"rule":{"interval":[{}]}}
```

The sampled recent scheduled executions (including execution IDs 2124 and 2135) completed the five-minute review-deadline watchdog path, ending at `Get Latest Article Review State — Timeout`. They did not demonstrate execution of the daily discovery path.

**Required action:** configure the intended daily cadence explicitly in the `Africa/Lagos` timezone, then prove one real scheduled run reaches discovery, research, writing, QA, image generation, review-queue persistence and Telegram delivery. Do not infer a successful content run from a successful watchdog run.

The desired clock time should be confirmed before setting the production schedule.

### P1 — Active production version differs from latest saved draft

Observed WF-01 versions:

- Published active version: `d08179d1-7428-458b-84d8-373b8e99363d`
- Latest saved draft: `5a5cca56-b676-425b-8661-cfeee71af036`

The latest draft is named **Consolidate topic-grounded image pipeline**. Comparing the two versions showed parameter changes in only three nodes:

- `Prepare Image Generation Prompt`
- `Prepare Image Retry Prompt`
- `Prepare Final Image Retry Prompt`

No node additions, removals or connection changes were present in that comparison. The draft is not the published production version. Therefore, scheduled production executions continue to use the active version until a controlled promotion occurs.

**Required action:** test the draft image-prompt changes on isolated benchmark inputs and real representative article briefs; only then promote the exact tested version. Record the active version ID after promotion.

### P1 — Image relevance failure despite successful generation

Manual execution **2125** reached the image rejection gate after three generation attempts (one initial generation and two retries).

Observed results:

- Image-generation HTTP response: 200.
- Clef inspection HTTP response: 200.
- Subject relevance: 0.080.
- Animated-style confidence: 0.913.
- Text-free confidence: 0.852.
- Relevant-scene confidence: 0.226.
- Overall relevance score reported by the workflow: 2/5.

The system correctly held the article before Telegram review. The failure is image-to-article grounding, not merely image API availability.

**Required action:** make the visual brief describe one unmistakable article-specific object, workflow or mechanism. The prompt should derive the scene from the article's actual subject and practical mechanism, not broad category labels or generic technology imagery. Retry prompts must change the composition or subject representation, not simply repeat the same concept with extra adjectives.

Keep the rejection gate. Do not lower its thresholds merely to increase image acceptance.

### P1 — Research tool argument serialization is fragile

Executions 2116 and 2125 recorded a Tavily MCP validation error. The first call supplied enum values containing embedded quote characters:

- `search_depth` arrived as `"advanced"` rather than `advanced`.
- `topic` arrived as `"general"` rather than `general`.

A retry/fallback path allowed some runs to proceed, but this is unnecessary fragility.

**Required action:** consolidate the repeated Tavily instructions into one short tool contract and prefer explicit typed tool arguments where the node supports them. Validate the returned research pack independently of the model's prose. The research gate should continue to require at least three useful sources across at least two independent non-vendor domains; vendor material may verify product facts but must not be counted as independent evidence.

### P1 — Metadata handoff has been patched repeatedly

Execution 2116 failed because the article category was missing or unsupported at `Prepare Image Search Input`. A subsequent saved version, **Fix category context fallback**, added category resolution from validated upstream context or article frontmatter and rejects unsupported/conflicting values.

Earlier execution 2110 failed with an invalid JavaScript token in the same image-input normalization area. Earlier execution 2101 failed the image prompt self-check because the worst-case prompt reached 743 characters.

These are distinct historical failures, and later patches address parts of them. Do not reapply old fixes blindly. Treat the latest normalizer and prompt builder as the candidate implementation, and cover their edge cases in isolated tests before promotion.

### P1 — Writer model timeout and fallback path

Execution 2116 recorded an OpenRouter article-writer timeout. The workflow has a NVIDIA fallback writer and separate output validators. Retain this fallback, but ensure both writers produce the same article envelope and metadata contract. A fallback must not bypass validation or silently omit required fields.

### P2 — Error logging is present; alerting is incomplete

WF-99 records the workflow ID, execution ID, node, message, timestamp and request/article correlation where available. It updates the content request's last error.

No external alert delivery was present in the inspected WF-99 graph. A failure can therefore be recorded without immediately notifying an operator.

**Required action:** add a deduplicated operational alert for production failures, with a link to the execution and the correlated request/article ID. Keep the data-table event as the durable audit record. Do not alert on every benign retry; alert on terminal failures, stalled production, and missed expected heartbeats.

### P2 — Website and automation validation rules should be one contract

The website content schema defines categories and field types, but allows image metadata to be absent and source lists to default empty. The automation's pre-review and publication checks require more:

- Supported category.
- Valid title, description, author and Lagos publication date.
- `draft: true` before review.
- A real HTTPS featured image with useful alt text and provenance.
- Supporting HTTPS sources.
- Disclosure value consistent with the final affiliate-link audit.
- Exact independent editorial QA PASS.
- Confirmed Telegram delivery and a valid review decision or timeout state.
- Duplicate slug guard and deployment/live-URL verification.

**Required action:** publish one canonical content schema/contract and make both the website schema and n8n gates enforce compatible rules. Keep publication-only state separate from authoring metadata.


### P1 — Existing published articles currently have no featured-image URL

A spot-check of six published article Markdown files on `main` found an empty `featuredImage` value in every one:

- `ai-saas-practical-shortlist.md`
- `automation-checklist-for-lean-team.md`
- `debugging-software-issues-fast.md`
- `troubleshoot-api-integrations.md`
- `ai-pilot-small-team.md`
- `workflow-automation-end-to-end.md`

The article page component renders the hero image only when `article.data.featuredImage` is truthy. Consequently, these six pages do not render a featured image. The article-card component is also text-only.

**Required action:** establish a one-time image backlog for existing published articles, create a category- and article-specific image brief for each, run the same visual QA used for new articles, and add the final HTTPS URL, accurate alt text and image provenance. Do not bulk-attach generic category illustrations. Make the card image optional until each image has passed QA.



### P2 — Legacy affiliate disclosure flags and research depth need a content refresh pass

In the same published-article sample, the AI/SaaS shortlist and automation checklist have `affiliateDisclosure: true`, but their inspected article bodies contain no affiliate redirect links. The disclosure component is rendered from that frontmatter boolean. This should be reconciled against the final article body and registry, rather than set optimistically.

The sample also shows uneven research depth: some older articles list only two sources, and several sources are vendor/product documentation. This does not automatically make those articles inaccurate or unsuitable, but they have not been revalidated against the newer research standard used by WF-01.

**Required action:** run a one-time legacy-content review. Reconcile each disclosure flag with actual approved affiliate links; classify each source as independent, vendor/primary, community or other; refresh material claims that need current evidence; and preserve articles that remain useful and honest. Do not add affiliate links just to justify a disclosure.


### P2 — Affiliate controls are worth preserving

The site registry requires `approved`, `active` and valid HTTPS before a redirect is returned. The registry currently marks NordVPN approved/active; other observed entries are disabled.

The publishing workflow separately audits relevance and disclosure. Keep the registry as the sole source of affiliate destinations and approval state. Never allow an LLM to invent or supply a destination URL. Verify disclosure against the final article after link insertion, not just against the model's proposed decision.

---

## 4. Canonical content handoff contract

Every stage should preserve a single structured envelope. Do not rely on a model-generated article body as the only transport object.

Recommended canonical fields:

```json
{
  "schemaVersion": "prismbyte-content-v1",
  "requestId": "stable-request-id",
  "articleId": "stable-article-id",
  "status": "research_pending",
  "category": "automation",
  "topic": "specific reader problem",
  "searchIntent": "informational",
  "targetReader": "solo founder or small online business",
  "article": {
    "title": "",
    "description": "",
    "slug": "",
    "markdown": "",
    "publishDate": "",
    "draft": true
  },
  "research": {
    "status": "complete",
    "sources": [],
    "independentDomainCount": 0,
    "limitations": []
  },
  "editorialQa": {
    "status": "pending",
    "blockingIssues": [],
    "notes": []
  },
  "image": {
    "status": "pending",
    "url": "",
    "alt": "",
    "source": "",
    "promptVersion": "",
    "visualQa": {}
  },
  "affiliate": {
    "registryVersion": "",
    "decisions": [],
    "verifiedInFinalArticle": false,
    "disclosureRequired": false
  },
  "review": {
    "status": "not_sent",
    "telegramMessageIds": [],
    "sentAt": null,
    "deadlineAt": null,
    "decisionAt": null
  },
  "publication": {
    "status": "not_ready",
    "commit": null,
    "deploymentId": null,
    "liveUrl": null,
    "verifiedAt": null
  },
  "provenance": {
    "workflowId": "",
    "workflowVersionId": "",
    "executionId": "",
    "createdAt": "",
    "updatedAt": ""
  }
}
```

The object above is a target contract, not a statement that every field already exists in the current database. Map existing data-table fields into it before changing storage. Keep identifiers stable across retries.

### Stage contracts

| Stage | Required input | Required output / pass condition |
|---|---|---|
| Discovery | Category, date, bounded search budget | One reader problem, intent, audience and evidence leads; reject if weak |
| Research | Selected candidate | Source register, source types, evidence excerpts, limitations; independent-source gate |
| Writing | Valid research pack | Complete article in canonical envelope; preserve search intent and source attribution |
| Editorial QA | Article plus evidence pack | Independent exact PASS; blocking issues separated from non-blocking notes |
| Image brief | Final article and category | Article-specific visual brief with subject, mechanism, composition and alt-text intent |
| Image generation | Approved brief and prompt version | Binary/image URL plus generation metadata |
| Visual QA | Generated image and article brief | Subject match, scene relevance, style, text-free and overall quality; bounded targeted retries |
| Affiliate enrichment | Final article and live registry | Optional relevant insertions only; final registry/destination and disclosure verification |
| Telegram review | QA-passed article and image | All message IDs confirmed; one stable review record and deadline |
| Publication | Approved/eligible review record | Revalidate article, duplicate slug, draft state, disclosure and image; commit only after all gates pass |
| Deployment | GitHub commit | Deployment success plus live URL verification |
| Rollback | Failed deployment or failed live verification | Restore draft state, record failure and notify operator |

Every stage must preserve `requestId`, `articleId`, `schemaVersion`, `workflowVersionId` and `executionId`. Retries must be idempotent and must not create duplicate articles, review rows, affiliate links or Telegram decisions.

---

## 5. Consolidation rules

1. **One canonical prompt per role.** Remove duplicated/conflicting instructions across the primary and fallback agents. Primary and fallback models must use the same input/output contract.
2. **One metadata normalizer.** Parse frontmatter once, resolve category from trusted upstream state, validate conflicts, and emit one canonical article object. Avoid independent ad-hoc category/date/author logic in later nodes.
3. **One research validator.** Apply the same URL, source type, evidence, domain and source-count rules to Tavily and Bright Data results. Provider-specific adapters may normalize payloads; they must not redefine quality thresholds.
4. **One editorial QA schema.** Both model providers must return the same exact fields. Non-blocking notes must never be promoted to blocking failures.
5. **One visual QA evaluator.** Initial and retry inspections should call the same evaluator/helper with attempt metadata. Only the retry prompt and image input should vary.
6. **One affiliate registry.** LLMs may suggest paragraph rewrites and registry slugs, never destinations or approval state.
7. **One publication gate.** Manual approval and timeout paths must converge on the same validator and duplicate guard. Timeout must not bypass any content or image gate.
8. **One error event shape.** WF-99 and all workflows should record the same event fields and stable correlation identifiers.
9. **Version every material change.** Record prompt version, schema version, workflow version and model/provider used in the article audit trail.
10. **No direct-to-main experiments.** Validate changes on isolated test inputs, then publish a reviewed workflow version and verify the active version ID.

---

## 6. Required quality gates

### Research gate
- At least three useful source records.
- At least two independent non-vendor domains.
- Each source has a real HTTPS URL, title, type and usable evidence.
- Search snippets are leads, not proof of a page fetch.
- No invented quotes, prices, tests, features, statistics or experience.
- If evidence is insufficient, hold rather than fabricate.

### Article gate
- Correct reader intent and category.
- Clear answer to the reader's real problem.
- Useful, actionable depth without filler.
- Accurate and faithful source attribution.
- No fabricated first-hand experience, direct quotations or statistics.
- Material claims that affect money, privacy, safety or legal decisions are adequately supported or qualified.
- Complete frontmatter and valid source URLs.

### Image gate
- Image depicts the article's actual subject or mechanism.
- Image is relevant at thumbnail size and visually coherent.
- No text, fake interface copy, watermarks or unrelated brand marks.
- Alt text describes the image's actual content.
- Image provenance and final URL are stored.
- Retry prompts make a meaningful visual change.
- Failed visual QA blocks review and publication.

### Publishing gate
- Exact independent editorial QA PASS.
- Real HTTPS image and complete metadata.
- Affiliate disclosure matches verified links in the final article.
- Confirmed Telegram delivery and valid approval/timeout state.
- Duplicate slug check immediately before commit.
- Draft-to-published state change is controlled.
- GitHub commit, Cloudflare deployment and live URL all verified.
- If deployment/live verification fails, restore draft state and record/alert.

---

## 7. Controlled remediation sequence

### Phase A — Stabilize and observe
- Confirm the intended daily discovery schedule time and configure it explicitly.
- Run one isolated full-path test without publication side effects.
- Capture stage-level pass/fail, latency, model/provider and source/image provenance.
- Add external terminal-failure notification and a missed-run heartbeat.

### Phase B — Consolidate contracts
- Adopt the canonical content envelope and schema version.
- Align Astro content validation with n8n authoring and publication requirements.
- Consolidate primary/fallback research, writer and QA schemas.
- Consolidate image QA evaluation and retry logic.

### Phase C — Image quality improvement
- Build a benchmark set covering all three categories and multiple article types.
- Score image-to-article subject match separately from style and image cleanliness.
- Compare the current active image prompt against the latest saved draft using the same benchmark set.
- Promote only when relevance improves without weakening the visual gate.

### Phase D — Release and monitor
- Save a named workflow version and export/backup it.
- Test manual, scheduled, failure, retry, approval, timeout, duplicate and rollback paths.
- Promote the exact tested version.
- Verify the active version ID and one successful scheduled end-to-end run.
- Monitor terminal failure rate, research rejection rate, image pass-after-retry rate, Telegram delivery, deployment verification and rollback events.

---

## 8. Acceptance criteria

The system is not considered production-reliable until all are true:

- The daily discovery trigger runs at the agreed local time.
- A scheduled execution reaches every intended stage and stops only at an intentional human-review boundary.
- Research outputs meet the evidence contract without malformed tool arguments.
- Primary and fallback writers produce equivalent valid article metadata.
- All three content categories pass normalization tests.
- Image briefs are specific to the actual article; representative benchmark images pass visual QA without relaxing thresholds.
- Failed image attempts never leak into review or publication.
- Affiliate destinations can only come from the approved registry and disclosures match final content.
- Telegram review is idempotent and has a single authoritative decision record.
- Duplicate slugs are blocked.
- GitHub commit, deployment and live URL are verified before marking an article published.
- WF-99 records terminal failures and sends a deduplicated operator alert.
- The tested workflow version is the active workflow version.
- Website tests, Astro checks and production build pass on the exact release commit.

---

## 9. Audit limitations and change log

This audit used live n8n workflow definitions, workflow version history, selected execution records, Activepieces flow inventory, and the current GitHub `main` branch files.

The sampled n8n execution records included 2101, 2110, 2116, 2124, 2125 and 2135. The workflow version comparison was between the published active version and latest saved draft.

The repository's existing `AUDIT_REPORT.md` is dated 2026-11-17 and is historical. This document supersedes it for the automation reliability findings in this audit, but does not delete or rewrite the earlier report.

**Not performed in this audit:** a fresh local `npm test`, `astro check` or production build; a Cloudflare deployment; a live affiliate click-through; an end-to-end Telegram approval; or a production schedule change. These must be completed in the controlled remediation phases.

**Changes made by this audit:** this report only. No website source code, production n8n workflow, schedule, credentials, affiliate registry or deployment was changed.
