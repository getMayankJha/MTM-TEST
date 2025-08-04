// worker.js
const { expect } = require('chai');
const { workerData, parentPort } = require('worker_threads');
const fs = require('fs');
const path = require('path');
const { Builder } = require('selenium-webdriver');

const LoginPage = require('../Pages/LoginPage');
const WorkspacePage = require('../Pages/WorkspacePage');
const { runScenario } = require('./campaignRunner');
const config = require('../config');

(async () => {
  const results = [];
  const driver = await new Builder().forBrowser('chrome').build();

  try {
    const loginPage = new LoginPage(driver);
    const workspacePage = new WorkspacePage(driver);

    await driver.get(config.baseUrl);
    await loginPage.login(config.username, config.password);

    const loginSuccess = await loginPage.isLoginSuccessful();
    expect(loginSuccess).to.be.true;

    for (const scenario of workerData.scenarios) {
      scenario.attempt = scenario.attempt || 1; // << make it explicit up front
      try {
        console.log(`👷 Worker ${workerData.index} - Running: ${scenario.name} (Attempt ${scenario.attempt})`);
        await runScenario(driver, scenario);
        results.push({
          name: scenario.name,
          status: 'passed',
          attempt: scenario.attempt
        });
      } catch (err) {
        console.error(`❌ Worker ${workerData.index} - Failed: ${scenario.name} (Attempt ${scenario.attempt})`, err.message);
        results.push({
          name: scenario.name,
          status: 'failed',
          error: err.message,
          attempt: scenario.attempt
        });
      }
    }
  } catch (err) {
    console.error(`❌ Worker ${workerData.index} initialization error:`, err.message);
    results.push({
      name: 'Login or Init Failure',
      status: 'failed',
      error: err.message,
      attempt: 1
    });
  } finally {
    // Add "not_executed" scenarios if they didn't make it into the results
    const assignedScenarioNames = new Set(workerData.scenarios.map(s => s.name));
    const completedScenarioNames = new Set(results.map(r => r.name));

    for (const scenario of workerData.scenarios) {
      if (!completedScenarioNames.has(scenario.name)) {
        results.push({
          name: scenario.name,
          status: 'not_executed',
          error: 'Scenario not executed',
          attempt: scenario.attempt || 1
        });
      }
    }

    await driver.quit();

    // Write results to file
    const reportDir = path.join(__dirname, 'report');
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir);
    }

    const logPath = path.join(reportDir, `worker-${workerData.index}-${Date.now()}.json`);
    fs.writeFileSync(logPath, JSON.stringify(results, null, 2));

    parentPort.postMessage(`📝 Worker ${workerData.index} done, report saved.`);
  }

})();

