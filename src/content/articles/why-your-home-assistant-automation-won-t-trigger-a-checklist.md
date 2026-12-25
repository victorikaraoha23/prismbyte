---
title: "Why Your Home Assistant Automation Won’t Trigger – A Checklist"
description: "Step‑by‑step causes and fixes for automations that stay silent even when conditions appear met"
publishDate: "2026-12-25"
category: automation
tags:
  - home-assistant
  - automation
  - troubleshooting
author: "Vikara"
featuredImage: "https://raw.githubusercontent.com/victorikaraoha23/prismbyte/main/public/images/generated/prismbyte-why-your-home-assistant-automation-won-t-trigger-a-checklist-2026-12-24T23-08-41-802Z.jpg"
featuredImageAlt: "Editorial illustration for the article: Why Your Home Assistant Automation Won’t Trigger – A Checklist."
imageSource: "AI-generated with Cloudflare Workers AI FLUX.1 Schnell; passed structured visual inspection with Cloudflare Clef; stored on the production main branch."
draft: false
sources:
  - "https://www.home-assistant.io/docs/automation/troubleshooting"
  - "https://www.home-assistant.io/docs/automation/how-automations-react-to-changes"
  - "https://hometechops.com/smart-home/home-assistant-automation-not-triggering"
  - "https://www.connectedcasa.net/blog/home-assistant-automation-delay"
  - "https://community.home-assistant.io/t/automation-ui-needs-an-option-to-ignore-unexpected-triggers-when-state-changes-from-or-to-unavailable-or-unknown/463141"
  - "https://hometechnerves.com/home-assistant-automation-not-triggering"
affiliateDisclosure: false
---

# Why Your Home Assistant Automation Won’t Trigger

It’s a familiar sinking feeling: you see the sensor change, the condition looks right, yet the lights stay off or the script never runs. Home Assistant automations are powerful, but several “silent” factors can stop them from firing. Below is a practical checklist grounded in official docs, independent practitioner run‑books, and community experience.

## 1. Is the automation actually enabled?

Even after an edit, Home Assistant may leave an automation in a **disabled** state, especially after YAML imports or config syncs.

- Open **Settings → Automations & scenes** and verify the toggle is on.
- If you recently edited the YAML, remember that changes **don’t take effect** until you **Reload automations** (Developer Tools → YAML → Reload Automations) or restart Home Assistant.

## 2. Check the automation mode (single vs. restart vs. queued vs. parallel)

By default automations run in **single** mode. While one instance is active, new triggers do not start; Home Assistant logs a warning, but the practical effect is that re-runs are blocked. This explains why an automation works once after a restart and then stops responding.

| Mode | Behaviour |
|------|-----------|
| **single** (default) | While one run is active, new triggers do not start; a warning is logged. Symptom: works once, then ignores later triggers. |
| **restart** | Previous run is stopped first; new run starts only if conditions are met. |
| **queued** | Current run continues; the new run waits until it finishes, then starts. |
| **parallel** | Multiple instances can run simultaneously. |

If your automation “works once then ignores later triggers,” switch the mode to **restart**, **queued**, or **parallel** depending on whether you need exclusive or concurrent execution.

**How to change:** edit the automation’s `mode:` line in YAML or use the UI’s mode selector.

## 3. Read the automation trace first

The trace is the fastest diagnostic tool.

- Go to **Settings → Automations & scenes**, select the automation, then open **Traces**.
- If **no trace appears**, the trigger never fired (possible causes: disabled automation, entity unavailable, or the trigger itself isn’t matching the state change).
- If a trace appears but stops at a **condition**, the trigger worked but a condition blocked the action.

## 4. Triggers react to state changes, not to a static true state

A common misconception: “If the door sensor is `on`, the automation should run.” In reality, most triggers fire only **when the state changes** from one value to another. If a condition stays `true`, the automation won’t re‑fire.

- For a **State changed** trigger, you can clear the **From** field so the trigger also reacts when an entity returns from `unavailable` or `unknown`.
- If you need the automation to start when a sensor becomes `on` after being `off`, be sure the trigger’s `from:` is either omitted or set appropriately.

> “In the State changed trigger, clear From. The trigger then also reacts when the entity comes back from unavailable. Triggers only react to changes, not to something staying true.” — Home Assistant, Troubleshooting automations

> “Most triggers for a specific kind of entity do not react when an entity comes back from unavailable or unknown. The State changed trigger does react to that change, for example, from unavailable to on.” — Home Assistant, How automations react to changes

## 5. Handling unavailable / unknown entities

Community reports note that unexpected state transitions involving `unavailable` or `unknown` can cause unwanted firings or, conversely, be ignored entirely.

- **Workaround 1:** Clear the `From` field in a State changed trigger to capture transitions from `unavailable` → `on`.
- **Workaround 2:** Use a template condition that explicitly filters out `unknown`/`unavailable`, e.g., `{{ states('sensor.x') != 'unknown' and states('sensor.x') != 'unavailable' }}`.

> “Unexpected behavior because automation will also trigger on state changes from or to 'unknown' or 'unavailable'. Workaround: use explicit from/to states or a template condition filtering out unknown/unavailable.” — Home Assistant Community

## 6. Numeric_state triggers vs. numeric_state conditions

It’s easy to conflate these two, but they behave differently.

- A **numeric_state trigger** fires only when a value **crosses** a threshold — for example, when temperature goes from below 22 to above 22. If the temperature is already above 22, the trigger does not fire just because the value is high.
- A **numeric_state condition** evaluates the **current value** at the moment the trigger fires. If the condition is false at that instant, the action won’t run, even if the value later becomes true.

Test templates live in **Developer Tools → Template**. Consider pairing a State changed trigger with a condition that checks the current value, or restructure with a timer that periodically re‑evaluates.

## 7. YAML edits need a reload or restart

Even a correct YAML change won’t be active until you **Reload automations** or **restart Home Assistant**. Forgetting this step is a frequent cause of “automation not triggering after edit.”

- After editing, open **Developer Tools → YAML → Reload Automations**.
- If you added or removed integrations, a full **restart** may be required.

## 8. Conditions are evaluated at trigger time

A condition that is `false` when the trigger fires means the action never runs, even if the condition later becomes `true`. This is especially relevant for:

- **Time patterns** that may not align with the exact moment of the trigger.
- **Template conditions** that reference other entities which may lag.

Always verify that the condition is `true` **at the moment of the trigger**, not merely “eventually true.”

## 9. Missing entity in the automation picker

If your new device doesn’t appear in the automation picker, the issue is often integration‑specific:

- Ensure the integration is **running** and the entity is **visible** in **Settings → Devices & services**.
- Some integrations expose entities only after a **configuration** step or a **restart**.

## 10. Balancing trade-offs

- **Single mode** is the simplest; keep it if you only need one execution per trigger event and can tolerate the block.
- **Restart mode** stops the previous run, good for most “set‑and‑forget” automations.
- **Queued/parallel** modes let multiple instances run, but may lead to overlapping actions (e.g., turning on the same light twice). Use only when you truly need concurrent execution.

---

# Hidden Questions Answered

| Question | Answer |
|----------|--------|
| **Why does my automation only work after a Home Assistant restart?** | The automation may have been disabled after an edit, or it was running in **single mode** and the previous instance blocked new triggers. Reloading or switching mode resolves it. |
| **Does single mode prevent my automation from re‑triggering?** | Yes. While one run is active, new triggers do not start; a warning is logged. Switch to **restart**, **queued**, or **parallel** mode. |
| **How do I read automation traces to find the failure point?** | Go to **Settings → Automations & scenes**, select the automation, then open **Traces**. No trace = trigger didn’t fire; trace stopping at a condition = trigger worked, condition blocked. |
| **Do triggers ignore state changes from unavailable/unknown?** | Most triggers ignore them, but a **State changed** trigger with the `From` field cleared will react (e.g., `unavailable → on`). Community workarounds use template filters. |
| **Why is my trigger entity missing from the automation picker?** | The entity may not be exposed yet, the integration may need a restart, or the device isn’t marked as “available”. Check integrations and the entity registry. |

---

# Concrete Next Steps

1. **Open the automation trace** after a trigger event. Note whether a trace appears and where it stops.
2. **Verify the automation is enabled** and **reload** (or restart) after any YAML change.
3. **Inspect the mode** setting; change to `restart` or `queued` if the automation “works once then stops”.
4. **For State changed triggers**, clear the `From` field if you want reactions from `unavailable`/`unknown`.
5. **Test templates** in Developer Tools to ensure numeric thresholds and conditions evaluate as expected at trigger time.
6. **If a condition is always false**, restructure: use a trigger for the change and a condition for the state you need at that moment.

---

*This article synthesises official Home Assistant documentation, independent practitioner run‑books, and community discussion to give you a reliable diagnostic path. No two setups are identical, so adapt the steps to your own entities and integrations.*