<!--
Sync Impact Report
Version change: unratified template -> 1.0.0
Modified principles:
- Template principle 1 -> I. Static-First Delivery
- Template principle 2 -> II. Accessible Responsive Experience
- Template principle 3 -> III. Content and SEO Integrity
- Template principle 4 -> IV. Performance and Asset Discipline
- Template principle 5 -> V. Progressive Enhancement and Maintainability
Added sections:
- Static Website Constraints
- Delivery Workflow
Removed sections:
- Placeholder principle and section guidance
Templates requiring updates:
- .specify/templates/plan-template.md: updated
- .specify/templates/spec-template.md: updated
- .specify/templates/tasks-template.md: updated
- .specify/templates/commands/*.md: not present
Follow-up TODOs: none
-->
# spec-kit-demo Constitution

## Core Principles

### I. Static-First Delivery
Every feature MUST be deliverable as static files that can be served from a CDN,
object storage, or a simple static host. Runtime servers, databases, and private APIs
MUST NOT be introduced unless a specification documents why static generation,
client-side data, or build-time content cannot meet the user need. This keeps the
site easy to deploy, cache, preview, and reason about.

### II. Accessible Responsive Experience
Every page and component MUST work on mobile and desktop viewports, use semantic
HTML, preserve keyboard access, and meet WCAG 2.2 AA contrast and interaction
expectations. Visual changes MUST include states for focus, hover, disabled, loading,
and error conditions when those states exist. Accessibility is part of the delivered
experience, not a post-release cleanup task.

### III. Content and SEO Integrity
Published pages MUST have clear user-facing purpose, accurate copy, meaningful page
titles, metadata, heading hierarchy, canonical URLs when applicable, and appropriate
social preview data. Navigation labels, calls to action, and media alternatives MUST
match the actual content delivered. Static websites depend on content clarity for
discovery, trust, and usability.

### IV. Performance and Asset Discipline
Features MUST set explicit performance budgets for page weight, render-blocking work,
and image/media treatment before implementation. Images MUST be sized for their
display context, avoid unnecessary third-party assets, and include dimensions or
responsive constraints to prevent layout shift. Static delivery is only valuable when
pages remain fast under normal network and device constraints.

### V. Progressive Enhancement and Maintainability
Core content and navigation MUST remain usable without fragile client-side behavior.
JavaScript MAY enhance interactivity, but it MUST NOT hide essential content paths or
replace simple HTML/CSS solutions without justification. Components, styles, and data
MUST be organized so a future maintainer can update content or layout without tracing
global side effects.

## Static Website Constraints

The default architecture is a static website with build-time assets and no required
runtime service. Client-side storage, analytics, forms, or third-party embeds MUST be
explicitly listed in the specification with privacy, failure, and fallback behavior.
Any external dependency that affects rendering, tracking, or content availability MUST
include a fallback or a documented reason no fallback is possible.

Generated output MUST be previewable locally before release. The repository MUST keep
source paths, generated assets, and deployment output clearly separated so review can
distinguish authored content from build artifacts.

## Delivery Workflow

Specifications MUST define the target audience, primary journey, supported viewports,
content requirements, accessibility expectations, and measurable success criteria for
each static-site feature. Plans MUST record the chosen static-site structure,
performance budget, asset strategy, and any justified exceptions to static-first
delivery.

Tasks MUST be grouped by independently demonstrable user story and include validation
for responsive layout, accessibility, content metadata, and build or preview output.
Before release, each feature MUST be reviewed against the constitution check, rendered
locally, and verified against its measurable outcomes.

## Governance

This constitution supersedes conflicting project practices for static website work.
Amendments require a documented rationale, an impact review of templates and runtime
guidance, and an updated Sync Impact Report in this file. Compliance is checked during
planning, task generation, and implementation review; any violation MUST be documented
in the plan with the simpler alternative that was rejected.

Versioning follows semantic versioning. MAJOR increments remove or redefine existing
principles in a way that changes compliance obligations. MINOR increments add a new
principle, section, or materially expanded governance requirement. PATCH increments
clarify wording without changing obligations.

**Version**: 1.0.0 | **Ratified**: 2026-06-05 | **Last Amended**: 2026-06-05
