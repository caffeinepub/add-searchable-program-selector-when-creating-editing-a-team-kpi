# Specification

## Summary
**Goal:** Roll back the application to Version 7 exactly (replacing current Version 9 UI/behavior) and publish Version 7 as the live deployment, while preserving existing canister state.

**Planned changes:**
- Restore frontend and backend code to match Version 7 behavior/UI, removing any Version 9-only screens, components, and flows from the built bundle.
- Align backend candid/interface and frontend actor calls to the Version 7 API expectations to avoid runtime method-not-found errors.
- Deploy Version 7 as a state-preserving upgrade so existing persisted data remains intact; add/adjust downgrade migration logic only if required for compatibility.

**User-visible outcome:** The live app serves the Version 7 UI and flows; Internet Identity login works as in Version 7, and core Version 7 sections (e.g., dashboard/management) load without client errors and without losing existing data.
