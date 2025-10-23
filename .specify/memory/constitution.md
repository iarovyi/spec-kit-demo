<!--
SYNC IMPACT REPORT
==================
Version Change: INITIAL → 1.0.0
Modified Principles: N/A (initial version)
Added Sections:
  - Core Principles (5 principles for static website development)
  - Performance Standards
  - Development Workflow
  - Governance
Removed Sections: N/A
Templates Status:
  ✅ .specify/templates/plan-template.md - Constitution Check gate aligned
  ✅ .specify/templates/spec-template.md - Requirements structure compatible
  ✅ .specify/templates/tasks-template.md - Task categorization aligned with principles
Follow-up TODOs: None
==================
-->

# Spec-Kit Demo Static Website Constitution

## Core Principles

### I. Simplicity First (NON-NEGOTIABLE)

Static sites MUST prioritize simplicity over complexity. Every component, dependency, and feature MUST justify its existence. Build processes MUST remain transparent and debuggable. Avoid build-time abstractions that obscure the relationship between source and output.

**Rationale**: Static websites thrive on predictability and low maintenance burden. Complexity compounds over time and creates long-term technical debt that undermines the core advantages of static site architecture.

### II. Performance By Default

All pages MUST load in under 2 seconds on 3G connections. HTML MUST be minified, assets MUST be optimized, and critical CSS MUST be inlined. Images MUST use modern formats (WebP, AVIF) with appropriate fallbacks. JavaScript MUST be minimal and defer/async loaded unless critical for initial render.

**Rationale**: Performance is a feature, not an optimization. Static sites promise speed—failure to deliver on this promise undermines user trust and SEO rankings.

### III. Accessibility Standards (WCAG 2.1 AA)

All pages MUST meet WCAG 2.1 Level AA compliance. Semantic HTML MUST be used throughout. All interactive elements MUST be keyboard navigable. Color contrast ratios MUST meet minimum standards. Alt text MUST be provided for all meaningful images.

**Rationale**: Accessibility is a fundamental requirement, not an enhancement. It ensures the site serves all users and meets legal compliance requirements in many jurisdictions.

### IV. Progressive Enhancement

Core content MUST be accessible without JavaScript. Styles MUST degrade gracefully on older browsers. Features MUST layer progressively—basic functionality first, enhancements for capable browsers. No single point of failure MUST block content access.

**Rationale**: Static sites must be resilient. Users with JavaScript disabled, legacy browsers, or assistive technologies must still access core content and functionality.

### V. Version Control & Reproducibility

All source files MUST be version controlled. Builds MUST be reproducible—same source MUST produce identical output. Dependencies MUST be locked to specific versions. Build configuration MUST be declarative and stored in repository.

**Rationale**: Reproducible builds enable confident deployments, easy rollbacks, and collaborative development. Declarative configuration ensures the build process is auditable and maintainable.

## Performance Standards

- **Time to First Byte (TTFB)**: < 600ms
- **First Contentful Paint (FCP)**: < 1.8s
- **Largest Contentful Paint (LCP)**: < 2.5s
- **Cumulative Layout Shift (CLS)**: < 0.1
- **Total Page Weight**: < 1MB for initial load (excluding lazy-loaded content)
- **Asset Optimization**: All images optimized, CSS/JS minified in production
- **Caching Strategy**: Static assets MUST have cache headers (1 year for immutable, appropriate for content)

## Development Workflow

### Quality Gates

1. **Pre-commit**: Linting (HTML, CSS, JS), formatting checks
2. **Pre-push**: Build validation, broken link checks
3. **Pull Request**: Accessibility audit, performance budget check, peer review
4. **Pre-deploy**: Full site build, lighthouse CI score validation (≥90 all categories)

### Review Requirements

- All changes MUST pass automated checks
- Visual regression testing REQUIRED for UI changes
- Accessibility review REQUIRED for new pages or components
- Performance impact MUST be documented for features adding >50KB

### Deployment Process

- Staging deployment REQUIRED before production
- Rollback procedure MUST be tested and documented
- Production deployments MUST be tagged in version control
- Deploy failures MUST trigger automatic rollback

## Governance

This constitution supersedes all other development practices and standards. All feature specifications, implementation plans, and code reviews MUST verify compliance with these principles. Any deviation MUST be explicitly justified in the Complexity Tracking section of the implementation plan.

### Amendment Process

1. Proposed changes MUST be documented with rationale
2. Impact assessment MUST cover all dependent templates and documentation
3. Version MUST be incremented according to semantic versioning:
   - **MAJOR**: Principle removals or incompatible redefinitions
   - **MINOR**: New principles or material expansions
   - **PATCH**: Clarifications, wording fixes, non-semantic refinements
4. All affected documentation MUST be updated before amendment is ratified
5. Migration plan REQUIRED for breaking changes

### Compliance Review

- Constitution compliance MUST be verified in all pull request reviews
- Quarterly audits MUST assess adherence to performance and accessibility standards
- Non-compliance incidents MUST be documented with remediation plans
- Templates and prompt files MUST reference current constitution version

**Version**: 1.0.0 | **Ratified**: 2025-10-23 | **Last Amended**: 2025-10-23
