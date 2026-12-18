<#
.SYNOPSIS
PowerShell runner for standalone skill repository tst-api-backward-compatibility.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/tst-api-backward-compatibility'
)

$ErrorActionPreference = 'Stop'
$SkillId = '124'
$SkillSlug = 'tst-api-backward-compatibility'
$RepoUrl = 'https://github.com/vbc-official/tst-api-backward-compatibility.git'

$RequiredInputs = @(
    @{ Field = 'Schema Artifact'; Detail = 'OpenAPI YAML/JSON, `.proto` files, GraphQL SDL, JSON Schema, or SQL migration.' },
    @{ Field = 'Baseline Version'; Detail = 'Target `main` branch, released git tag, or schema registry version to diff against.' },
    @{ Field = 'Diff Tool'; Detail = '`oasdiff`, `buf breaking`, `graphql-inspector`, or custom contract test.' },
    @{ Field = 'Consumer Policy'; Detail = 'Deprecation window, supported versions, and rollout strategy (rolling/canary).' }
)
$Checklist = @(
    'Automated schema diff output comparing branch against baseline.',
    'Zero unapproved breaking changes in public APIs or events.',
    'Expand-contract plan for any incompatible DB or API evolution.',
    'CI breaking-change gate configured or verified.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Automated Breaking-Change Detection for Public APIs and Schemas'
            Category = 'Testing, Debugging & Quality'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
