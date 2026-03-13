/**
 * SlopStop GitHub Action
 * Main entry point for issue triage automation
 */

const core = require('@actions/core');
const github = require('@actions/github');
const { analyzeIssue, getTriageComment } = require('./triage');
const { calculateSimilarity } = require('./duplicate');

/**
 * Main action execution function
 */
async function run() {
  try {
    const token = core.getInput('github-token', { required: true });
    const labelName = core.getInput('label-name') || 'needs-details';

    const context = github.context;

    if (!context.payload.issue) {
      core.info('This action only runs on issue events');
      return;
    }

    const issue = context.payload.issue;
    const issueNumber = issue.number;
    const issueTitle = issue.title || '';
    const issueBody = issue.body || '';

    const octokit = github.getOctokit(token);
    const owner = context.repo.owner;
    const repo = context.repo.repo;

    const issues = await octokit.rest.issues.listForRepo({
      owner,
      repo,
      state: "open",
      per_page: 50
    });

    const duplicates = [];
    for (const existing of issues.data) {
      if (existing.number === issueNumber) continue;

      const score = calculateSimilarity(issueTitle, existing.title);
      if (score > 0.6) {
        duplicates.push(existing);
      }
    }

    if (duplicates.length > 0) {
      core.warning(`Found ${duplicates.length} possible duplicate(s).`);
      
      let duplicateMessage = `⚠ SlopStop Duplicate Detection\n\nThis issue may already exist.\n\nPossible related issues:\n\n`;
      duplicates.forEach(dup => {
        duplicateMessage += `#${dup.number} — ${dup.title}\n`;
      });
      duplicateMessage += `\nPlease check if your issue matches one of the above before creating a new report.`;

      await octokit.rest.issues.createComment({
        owner,
        repo,
        issue_number: issueNumber,
        body: duplicateMessage
      });
    }

    core.info(`Analyzing issue #${issueNumber}: ${issueTitle}`);

    const analysis = analyzeIssue(issueTitle, issueBody);

    core.info(`Analysis results:`);
    core.info(`  - Short issue: ${analysis.checkResults.isShort}`);
    core.info(`  - Missing reproduction: ${analysis.checkResults.missingReproduction}`);
    core.info(`  - Generic wording: ${analysis.checkResults.hasGeneric}`);
    core.info(`  - Needs details: ${analysis.needsDetails}`);

    if (!analysis.needsDetails) {
      core.info('Issue quality is acceptable. No action needed.');
      return;
    }

    core.warning(`Issue #${issueNumber} needs more details (failed ${analysis.failedChecks.length} checks)`);

    // octokit already initialized above

    await octokit.rest.issues.addLabels({
      owner,
      repo,
      issue_number: issueNumber,
      labels: [labelName]
    });

    core.info(`Added label "${labelName}" to issue #${issueNumber}`);

    const commentBody = getTriageComment();

    await octokit.rest.issues.createComment({
      owner,
      repo,
      issue_number: issueNumber,
      body: commentBody
    });

    core.info(`Posted triage comment on issue #${issueNumber}`);

    core.setOutput('needs-details', 'true');
    core.setOutput('failed-checks', analysis.failedChecks.join(', '));

  } catch (error) {
    core.setFailed(`Action failed: ${error.message}`);
  }
}

run();
