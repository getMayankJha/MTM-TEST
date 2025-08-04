// utils/generateReport.js
const fs = require('fs');
const path = require('path');
const { generateProductCampaignScenarios, generateHallmarkCampaignScenarios } = require('./campaignRunner');

const reportDir = path.join(__dirname, 'report');
const files = fs.readdirSync(reportDir).filter(f => f.endsWith('.json'));

let allResults = [];

// Load all worker results
for (const file of files) {
  const filePath = path.join(reportDir, file);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  allResults = allResults.concat(data);
}

// Master scenario list
const expectedScenarios = [
  ...generateProductCampaignScenarios(),
  ...generateHallmarkCampaignScenarios()
];

// Get best (latest or passed) result per scenario
const attemptMap = new Map();
for (const result of allResults) {
  const current = attemptMap.get(result.name);
  if (!current || result.attempt > current.attempt || (result.status === 'passed' && current.status !== 'passed')) {
    attemptMap.set(result.name, result);
  }
}

// Categorize results
const passed = [];
const failed = [];
const notExecuted = [];

for (const scenario of expectedScenarios) {
  const result = attemptMap.get(scenario.name);
  if (!result) {
    notExecuted.push(scenario.name);
  } else if (result.status === 'passed') {
    passed.push({ name: scenario.name, attempt: result.attempt });
  } else {
    failed.push({ name: scenario.name, attempt: result.attempt, error: result.error });
  }
}

// HTML template
const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>MTM Campaign Report</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 20px; }
    h1 { color: #333; }
    .section { margin-bottom: 40px; }
    .passed { color: green; }
    .failed { color: red; }
    .skipped { color: orange; }
    pre { background: #f4f4f4; padding: 10px; overflow-x: auto; }
  </style>
</head>
<body>
  <h1>📊 MTM Campaign Execution Report</h1>
  <p>Total Scenarios: ${expectedScenarios.length}</p>
  <p>✅ Passed: ${passed.length}</p>
  <p>❌ Failed: ${failed.length}</p>
  <p>⏳ Not Executed: ${notExecuted.length}</p>

  <div class="section">
    <h2 class="passed">✅ Passed Campaigns (${passed.length})</h2>
    <ol>
      ${passed.map(p => `<li>${p.name} <small>(Attempt: ${p.attempt})</small></li>`).join('')}
    </ol>
  </div>

  <div class="section">
    <h2 class="failed">❌ Failed Campaigns (${failed.length})</h2>
    <ol>
      ${failed.map(f => `
        <li>
          <strong>${f.name}</strong> <small>(Attempt: ${f.attempt})</small>
          <pre>${f.error || 'Unknown error'}</pre>
        </li>
      `).join('')}
    </ol>
  </div>

  <div class="section">
    <h2 class="skipped">⏳ Not Executed Campaigns (${notExecuted.length})</h2>
    <ol>${notExecuted.map(name => `<li>${name}</li>`).join('')}</ol>
  </div>
</body>
</html>
`;

fs.writeFileSync(path.join(reportDir, 'index.html'), html);
console.log('✅ HTML report generated at: utils/report/index.html');
