#!/usr/bin/env python3
"""Python runner and input validator for tst-api-backward-compatibility."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
