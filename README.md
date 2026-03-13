# SlopStop

**Automatically triage low-quality GitHub issues**

SlopStop is a GitHub Action that helps maintainers manage issue quality by automatically detecting and flagging issues that lack important details. It saves time by identifying vague bug reports and requesting more information before maintainers need to intervene.

## Features

- Automatic detection of low-quality issues
- Smart quality checks for common problems
- Helpful automated comments
- Customizable labels
- Zero configuration required

## How It Works

SlopStop analyzes each new issue using three quality checks:

### 1. Short Issue Detection
Flags issues with bodies shorter than 120 characters, which typically lack sufficient detail.

### 2. Missing Reproduction Steps
Checks for keywords indicating reproduction steps:
- "steps to reproduce"
- "reproduction"
- "how to reproduce"
- "reproduce"
- "steps:"

If none are found, the issue is flagged.

### 3. Generic Wording Detection
Identifies vague phrases that indicate low-quality reports:
- "not working"
- "broken"
- "please fix"
- "doesn't work"
- "issue here"
- "bug here"
- "error here"
- "help me"
- "urgent"

If two or more generic phrases appear, the issue is flagged.

### Decision Logic

**If 2 or more checks fail**, SlopStop will:
1. Add the `needs-details` label (customizable)
2. Post an automated comment requesting more information

## Installation

### Basic Setup

Create a workflow file at `.github/workflows/slopstop.yml`:

```yaml
name: SlopStop Issue Triage

on:
  issues:
    types: [opened]

jobs:
  triage:
    runs-on: ubuntu-latest
    permissions:
      issues: write
    steps:
      - uses: actions/checkout@v4
      - uses: ./
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}
```

### Using from GitHub Marketplace

```yaml
name: SlopStop Issue Triage

on:
  issues:
    types: [opened]

jobs:
  triage:
    runs-on: ubuntu-latest
    permissions:
      issues: write
    steps:
      - uses: your-username/slopstop-action@v1
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}
```

## Configuration

### Inputs

| Input | Description | Required | Default |
|-------|-------------|----------|---------|
| `github-token` | GitHub token for API access | Yes | `${{ github.token }}` |
| `label-name` | Label to add to low-quality issues | No | `needs-details` |

### Custom Label Example

```yaml
- uses: your-username/slopstop-action@v1
  with:
    github-token: ${{ secrets.GITHUB_TOKEN }}
    label-name: 'incomplete-issue'
```

## Outputs

| Output | Description |
|--------|-------------|
| `needs-details` | Set to `true` if the issue was flagged |
| `failed-checks` | Comma-separated list of failed check names |

## Example Workflow with Outputs

```yaml
name: SlopStop with Slack Notification

on:
  issues:
    types: [opened]

jobs:
  triage:
    runs-on: ubuntu-latest
    permissions:
      issues: write
    steps:
      - uses: your-username/slopstop-action@v1
        id: slopstop
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}

      - name: Notify on low quality
        if: steps.slopstop.outputs.needs-details == 'true'
        run: |
          echo "Issue flagged. Failed checks: ${{ steps.slopstop.outputs.failed-checks }}"
```

## Automated Comment

When an issue is flagged, SlopStop posts this comment:

```
⚠ SlopStop Automated Triage

This issue may be missing important information required for maintainers to investigate.

Please include:
• Steps to reproduce
• Expected behavior
• Logs or screenshots

Providing these details helps maintainers resolve issues faster.

If this information is already present, feel free to ignore this message.
```

## Development

### Local Setup

```bash
npm install
```

### File Structure

```
slopstop-action/
├── action.yml          # GitHub Action metadata
├── package.json        # Node.js dependencies
├── index.js            # Main entry point
├── triage.js           # Detection logic module
└── README.md           # Documentation
```

### Testing Locally

You can test the detection logic independently:

```javascript
const { analyzeIssue } = require('./triage');

const result = analyzeIssue(
  'My app is broken',
  'The app does not work. Please fix.'
);

console.log(result);
// {
//   needsDetails: true,
//   failedChecks: ['isShort', 'missingReproduction', 'hasGeneric'],
//   checkResults: { isShort: true, missingReproduction: true, hasGeneric: true }
// }
```

## Permissions

The action requires the following permissions:

```yaml
permissions:
  issues: write
```

This allows the action to:
- Add labels to issues
- Post comments on issues

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## License

MIT

## Support

If you encounter any issues or have questions, please open an issue on GitHub.
