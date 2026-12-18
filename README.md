# Automated Breaking-Change Detection for Public APIs and Schemas (Phát hiện tự động thay đổi phá vỡ tương thích API và Schema)

> **Category / Danh mục:** Testing, Debugging & Quality | **Repository:** `vbc-official/tst-api-backward-compatibility` | **License:** MIT

- **EN:** Detects breaking changes in REST/OpenAPI specs, GraphQL schemas, Protobuf definitions, and database migrations before release using automated diffing and expand-contract patterns.
- **VI:** **Phát hiện tự động thay đổi phá vỡ tương thích API và Schema** - Phát hiện breaking change trên đặc tả REST/OpenAPI, schema GraphQL, Protobuf và database migration trước khi phát hành nhờ đối chiếu tự động và mô hình expand-contract.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Automated Breaking-Change Detection for Public APIs and Schemas** (**Phát hiện tự động thay đổi phá vỡ tương thích API và Schema**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Modifying public REST endpoints, GraphQL types, gRPC `.proto` files, or shared event/Kafka schemas.
- Reviewing a PR that renames, removes, or narrows types on API fields or database columns.
- Setting up CI checks (`oasdiff`, `buf breaking`, `graphql-inspector`) to block accidental breaking changes.

**Sample Prompts (EN / VI):**
- *"Use `tst-api-backward-compatibility` to execute Automated Breaking-Change Detection for Public APIs and Schemas for my current project."*
- *"Áp dụng skill `tst-api-backward-compatibility` (Phát hiện tự động thay đổi phá vỡ tương thích API và Schema) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Automated Breaking-Change Detection for Public APIs and Schemas."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Additive changes (new optional request fields, new response fields with tolerant consumers) are safe; removals, renames, and tightening constraints are breaking.
- Never break existing clients in-place; use API versioning or the Expand-Migrate-Contract pattern.
- Run automated schema diff tools against the `main` branch or latest released tag in CI.
- Treat database schema changes under zero-downtime deploys with the same backward-compatibility discipline (old app code must run against new schema during rollout).

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Schema Artifact** | OpenAPI YAML/JSON, `.proto` files, GraphQL SDL, JSON Schema, or SQL migration. |
| **Baseline Version** | Target `main` branch, released git tag, or schema registry version to diff against. |
| **Diff Tool** | `oasdiff`, `buf breaking`, `graphql-inspector`, or custom contract test. |
| **Consumer Policy** | Deprecation window, supported versions, and rollout strategy (rolling/canary). |

**Sample JSON Payload (`input.json`):**
```json
{
  "Schema Artifact": "<OpenAPI YAML/JSON, `.proto` files, GraphQL SDL, >",
  "Baseline Version": "<Target `main` branch, released git tag, or schem>",
  "Diff Tool": "<`oasdiff`, `buf breaking`, `graphql-inspector`, >",
  "Consumer Policy": "<Deprecation window, supported versions, and roll>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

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

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Breaking Change Checklist: Removing/renaming field, changing type, adding required request param, tightening validation, or changing error/status semantics.
- Rolling-Deploy Invariant: Version N of the app must work cleanly with Version N+1 of the database schema.
- Deprecation Notice Rule: Mark deprecated fields with `deprecated: true` and a sunset date before removal.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Assuming 'nobody uses that field' without checking API telemetry or consumer contracts.
- [!] Adding a new enum value to a response when strict clients throw on unknown enum values.
- [!] Running `ALTER TABLE RENAME COLUMN` in a single deploy, crashing every running instance of the previous version.

### Verification Checklist
- [ ] Automated schema diff output comparing branch against baseline.
- [ ] Zero unapproved breaking changes in public APIs or events.
- [ ] Expand-contract plan for any incompatible DB or API evolution.
- [ ] CI breaking-change gate configured or verified.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/tst-api-backward-compatibility.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\tst-api-backward-compatibility` (Windows) or `~/.gemini/config/plugins/tst-api-backward-compatibility` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/tst-api-backward-compatibility/` into `.agents/skills/tst-api-backward-compatibility` or `.claude/skills/tst-api-backward-compatibility`.

### Repository Layout / Cấu trúc tệp
```text
tst-api-backward-compatibility/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/tst-api-backward-compatibility/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
