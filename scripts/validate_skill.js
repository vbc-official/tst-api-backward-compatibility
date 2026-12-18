#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
  "id": "124",
  "slug": "tst-api-backward-compatibility",
  "title": "Automated Breaking-Change Detection for Public APIs and Schemas",
  "description": "Detects breaking changes in REST/OpenAPI specs, GraphQL schemas, Protobuf definitions, and database migrations before release using automated diffing and expand-contract patterns.",
  "category": "Testing, Debugging & Quality",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Schema Artifact",
      "detail": "OpenAPI YAML/JSON, `.proto` files, GraphQL SDL, JSON Schema, or SQL migration."
    },
    {
      "field": "Baseline Version",
      "detail": "Target `main` branch, released git tag, or schema registry version to diff against."
    },
    {
      "field": "Diff Tool",
      "detail": "`oasdiff`, `buf breaking`, `graphql-inspector`, or custom contract test."
    },
    {
      "field": "Consumer Policy",
      "detail": "Deprecation window, supported versions, and rollout strategy (rolling/canary)."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Generate or Extract Current vs Baseline Schemas",
      "actions": [
        "Export the current OpenAPI/GraphQL/Protobuf schema from the feature branch and fetch the baseline from `main`.",
        "Verify both schemas are valid and syntactically clean before diffing."
      ]
    },
    {
      "stepTitle": "Run Automated Breaking-Change Diff",
      "actions": [
        "Execute `oasdiff breaking`, `buf breaking --against ...`, or `graphql-inspector diff`.",
        "Inspect every reported breaking change: removed endpoints/fields, new required request fields, narrowed enums, changed field types, or altered status codes."
      ]
    },
    {
      "stepTitle": "Verify Rolling-Deploy & DB Expand-Contract Safety",
      "actions": [
        "Check if DB migrations drop/rename columns or add `NOT NULL` without defaults while old app pods are still running.",
        "Plan multi-step Expand (add new column/field) -> Backfill/Dual-Write -> Contract (remove old after rollout) where needed."
      ]
    },
    {
      "stepTitle": "Remediate or Version Breaking Changes",
      "actions": [
        "Make new request fields optional with defaults, keep deprecated fields populated during the deprecation window, or bump the API version (`/v2/`).",
        "Re-run the breaking-change diff tool and confirm zero unapproved breaking changes."
      ]
    },
    {
      "stepTitle": "Enforce Schema Diff in CI and Update Consumer Docs",
      "actions": [
        "Wire the schema diff check into CI pull-request gates against `main` so future breaking changes are blocked automatically.",
        "Publish updated changelog/deprecation notices with sunset dates for any deprecated fields."
      ]
    }
  ],
  "rules": [
    "Breaking Change Checklist: Removing/renaming field, changing type, adding required request param, tightening validation, or changing error/status semantics.",
    "Rolling-Deploy Invariant: Version N of the app must work cleanly with Version N+1 of the database schema.",
    "Deprecation Notice Rule: Mark deprecated fields with `deprecated: true` and a sunset date before removal."
  ],
  "pitfalls": [
    "Assuming 'nobody uses that field' without checking API telemetry or consumer contracts.",
    "Adding a new enum value to a response when strict clients throw on unknown enum values.",
    "Running `ALTER TABLE RENAME COLUMN` in a single deploy, crashing every running instance of the previous version."
  ],
  "checklist": [
    "Automated schema diff output comparing branch against baseline.",
    "Zero unapproved breaking changes in public APIs or events.",
    "Expand-contract plan for any incompatible DB or API evolution.",
    "CI breaking-change gate configured or verified."
  ]
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
