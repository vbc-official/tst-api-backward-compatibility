---
name: tst-api-backward-compatibility
description: >-
  Use when: Modifying public REST endpoints, GraphQL types, gRPC `.proto` files, or shared event/Kafka schemas. Detects breaking changes in REST/OpenAPI specs, GraphQL schemas, Protobuf definitions, and database migrations before release using automated diffing and expand-contract patterns. Produces: Automated schema diff output comparing branch against baseline. | Kích hoạt khi cần: Phát hiện tự động thay đổi phá vỡ tương thích API và Schema - Phát hiện breaking change trên đặc tả REST/OpenAPI, schema GraphQL, Protobuf và database migration trước khi phát hành nhờ đối chiếu tự động và mô hình expand-contract..
---

# Automated Breaking-Change Detection for Public APIs and Schemas (Phát hiện tự động thay đổi phá vỡ tương thích API và Schema)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Testing, Debugging & Quality | **Repository:** `vbc-official/tst-api-backward-compatibility`
> **VI Summary:** Phát hiện breaking change trên đặc tả REST/OpenAPI, schema GraphQL, Protobuf và database migration trước khi phát hành nhờ đối chiếu tự động và mô hình expand-contract.

## 1. When to Use / Khi nào kích hoạt
- Modifying public REST endpoints, GraphQL types, gRPC `.proto` files, or shared event/Kafka schemas.
- Reviewing a PR that renames, removes, or narrows types on API fields or database columns.
- Setting up CI checks (`oasdiff`, `buf breaking`, `graphql-inspector`) to block accidental breaking changes.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Additive changes (new optional request fields, new response fields with tolerant consumers) are safe; removals, renames, and tightening constraints are breaking.
- Never break existing clients in-place; use API versioning or the Expand-Migrate-Contract pattern.
- Run automated schema diff tools against the `main` branch or latest released tag in CI.
- Treat database schema changes under zero-downtime deploys with the same backward-compatibility discipline (old app code must run against new schema during rollout).

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Schema Artifact** | OpenAPI YAML/JSON, `.proto` files, GraphQL SDL, JSON Schema, or SQL migration. |
| **Baseline Version** | Target `main` branch, released git tag, or schema registry version to diff against. |
| **Diff Tool** | `oasdiff`, `buf breaking`, `graphql-inspector`, or custom contract test. |
| **Consumer Policy** | Deprecation window, supported versions, and rollout strategy (rolling/canary). |

## 4. Step-by-Step Workflow / Quy trình thực hiện
### Step 1: Generate or Extract Current vs Baseline Schemas
  - Export the current OpenAPI/GraphQL/Protobuf schema from the feature branch and fetch the baseline from `main`.
  - Verify both schemas are valid and syntactically clean before diffing.

### Step 2: Run Automated Breaking-Change Diff
  - Execute `oasdiff breaking`, `buf breaking --against ...`, or `graphql-inspector diff`.
  - Inspect every reported breaking change: removed endpoints/fields, new required request fields, narrowed enums, changed field types, or altered status codes.

### Step 3: Verify Rolling-Deploy & DB Expand-Contract Safety
  - Check if DB migrations drop/rename columns or add `NOT NULL` without defaults while old app pods are still running.
  - Plan multi-step Expand (add new column/field) -> Backfill/Dual-Write -> Contract (remove old after rollout) where needed.

### Step 4: Remediate or Version Breaking Changes
  - Make new request fields optional with defaults, keep deprecated fields populated during the deprecation window, or bump the API version (`/v2/`).
  - Re-run the breaking-change diff tool and confirm zero unapproved breaking changes.

### Step 5: Enforce Schema Diff in CI and Update Consumer Docs
  - Wire the schema diff check into CI pull-request gates against `main` so future breaking changes are blocked automatically.
  - Publish updated changelog/deprecation notices with sunset dates for any deprecated fields.

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Breaking Change Checklist: Removing/renaming field, changing type, adding required request param, tightening validation, or changing error/status semantics.
- Rolling-Deploy Invariant: Version N of the app must work cleanly with Version N+1 of the database schema.
- Deprecation Notice Rule: Mark deprecated fields with `deprecated: true` and a sunset date before removal.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Assuming 'nobody uses that field' without checking API telemetry or consumer contracts.
- [!] Adding a new enum value to a response when strict clients throw on unknown enum values.
- [!] Running `ALTER TABLE RENAME COLUMN` in a single deploy, crashing every running instance of the previous version.

### Verification Checklist
- [ ] Automated schema diff output comparing branch against baseline.
- [ ] Zero unapproved breaking changes in public APIs or events.
- [ ] Expand-contract plan for any incompatible DB or API evolution.
- [ ] CI breaking-change gate configured or verified.
