import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
