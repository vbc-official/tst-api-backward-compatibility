#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="124"
SKILL_SLUG="tst-api-backward-compatibility"
REPO_URL="https://github.com/vbc-official/tst-api-backward-compatibility.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Schema Artifact" "OpenAPI YAML/JSON, `.proto` files, GraphQL SDL, JSON Schema, or SQL migration."
  printf '  - %s: %s\n' "Baseline Version" "Target `main` branch, released git tag, or schema registry version to diff against."
  printf '  - %s: %s\n' "Diff Tool" "`oasdiff`, `buf breaking`, `graphql-inspector`, or custom contract test."
  printf '  - %s: %s\n' "Consumer Policy" "Deprecation window, supported versions, and rollout strategy (rolling/canary)."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Automated schema diff output comparing branch against baseline."
  printf '%s\n' "2. [ ] Zero unapproved breaking changes in public APIs or events."
  printf '%s\n' "3. [ ] Expand-contract plan for any incompatible DB or API evolution."
  printf '%s\n' "4. [ ] CI breaking-change gate configured or verified."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --playbook)
    printf 'Workflow Playbook for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. Generate or Extract Current vs Baseline Schemas"
  printf '   - %s\n' "Export the current OpenAPI/GraphQL/Protobuf schema from the feature branch and fetch the baseline from `main`."
  printf '   - %s\n' "Verify both schemas are valid and syntactically clean before diffing."
  printf '%s\n' "2. Run Automated Breaking-Change Diff"
  printf '   - %s\n' "Execute `oasdiff breaking`, `buf breaking --against ...`, or `graphql-inspector diff`."
  printf '   - %s\n' "Inspect every reported breaking change: removed endpoints/fields, new required request fields, narrowed enums, changed field types, or altered status codes."
  printf '%s\n' "3. Verify Rolling-Deploy & DB Expand-Contract Safety"
  printf '   - %s\n' "Check if DB migrations drop/rename columns or add `NOT NULL` without defaults while old app pods are still running."
  printf '   - %s\n' "Plan multi-step Expand (add new column/field) -> Backfill/Dual-Write -> Contract (remove old after rollout) where needed."
  printf '%s\n' "4. Remediate or Version Breaking Changes"
  printf '   - %s\n' "Make new request fields optional with defaults, keep deprecated fields populated during the deprecation window, or bump the API version (`/v2/`)."
  printf '   - %s\n' "Re-run the breaking-change diff tool and confirm zero unapproved breaking changes."
  printf '%s\n' "5. Enforce Schema Diff in CI and Update Consumer Docs"
  printf '   - %s\n' "Wire the schema diff check into CI pull-request gates against `main` so future breaking changes are blocked automatically."
  printf '   - %s\n' "Publish updated changelog/deprecation notices with sunset dates for any deprecated fields."
    printf '\nRules & Guardrails:\n'
  printf '  * %s\n' "Breaking Change Checklist: Removing/renaming field, changing type, adding required request param, tightening validation, or changing error/status semantics."
  printf '  * %s\n' "Rolling-Deploy Invariant: Version N of the app must work cleanly with Version N+1 of the database schema."
  printf '  * %s\n' "Deprecation Notice Rule: Mark deprecated fields with `deprecated: true` and a sunset date before removal."
    ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
