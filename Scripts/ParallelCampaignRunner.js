// ParallelCampaignRunner.js
async function runMainRunner() {
  const fs = require('fs');
  const path = require('path');
  const { Worker } = require('worker_threads');
  const { generateProductCampaignScenarios, generateHallmarkCampaignScenarios } = require('../utils/campaignRunner');

  const MAX_ATTEMPTS = 3;
  const MAX_WORKERS = 2;
  const reportDir = path.join(__dirname, '../utils/report');

  function splitIntoChunks(arr, chunkCount) {
    const chunks = Array.from({ length: chunkCount }, () => []);
    arr.forEach((item, index) => chunks[index % chunkCount].push(item));
    return chunks;
  }

  function runWorker(workerData, index) {
    const workerPath = path.join(__dirname, '../utils/worker.js');
    return new Promise((resolve, reject) => {
      const worker = new Worker(workerPath, { workerData });
      worker.on('message', resolve);
      worker.on('error', reject);
      worker.on('exit', (code) => {
        if (code !== 0) reject(new Error(`Worker ${index} exited with code ${code}`));
      });
    });
  }

  function loadResults() {
    const files = fs.readdirSync(reportDir).filter(f => f.endsWith('.json'));
    const resultMap = new Map();

    for (const file of files) {
      const fileData = JSON.parse(fs.readFileSync(path.join(reportDir, file), 'utf-8'));

      for (const entry of fileData) {
        const existing = resultMap.get(entry.name);
        if (!existing || (entry.attempt || 1) > (existing.attempt || 1)) {
          resultMap.set(entry.name, entry); // Store latest attempt only
        }
      }
    }

    return Array.from(resultMap.values());
  }


  function getScenariosToRetry(allScenarios, latestResults) {
      
    if (
      latestResults.length === allScenarios.length &&
      latestResults.every(r => r.status === 'passed')
    ) {
      return []; // ✅ All scenarios passed — skip retry
    }

    const resultMap = new Map();
    latestResults.forEach(r => resultMap.set(r.name, r));

    const toRetry = [];

    for (const scenario of allScenarios) {
      const prev = resultMap.get(scenario.name);
      const attempt = prev ? (prev.attempt || 1) : 0;
      const status = prev ? prev.status : 'not_executed';

      if (status !== 'passed' && attempt < MAX_ATTEMPTS) {
        toRetry.push({ ...scenario, attempt: attempt + 1 });
      }
    }

    return toRetry;
  }



  (async () => {
    // Clean previous results (optional)
    if (fs.existsSync(reportDir)) {
      fs.rmSync(reportDir, { recursive: true, force: true });
    }
    fs.mkdirSync(reportDir);

    // === STEP 1: INITIAL RUN ===
    const allScenarios = [
      ...generateProductCampaignScenarios(),
      ...generateHallmarkCampaignScenarios()
    ]; 

    const chunks = splitIntoChunks(allScenarios, MAX_WORKERS);
    const initialRun = [];

    console.log(`🚀 Initial Run: ${allScenarios.length} scenarios`);

  chunks.forEach((chunk, i) => {
    initialRun.push(runWorker({ scenarios: chunk.map(s => ({ ...s, attempt: 1 })), index: i }));
  });


    await Promise.all(initialRun);

    // === STEP 2: RERUN LOOP ===

  const allResults = loadResults();
  console.log(`🧾 Total result entries found: ${allResults.length}`);
  console.log(`✅ Passed: ${allResults.filter(r => r.status === 'passed').length}`);
  console.log(`❌ Failed: ${allResults.filter(r => r.status === 'failed').length}`);
  console.log(`⚠️ Not Executed: ${allResults.filter(r => r.status === 'not_executed').length}`);


  let toRetry = getScenariosToRetry(allScenarios, allResults);

  while (toRetry.length > 0) {
    console.log(`🔁 Retrying ${toRetry.length} failed/unexecuted scenarios`);

    const retryChunks = splitIntoChunks(toRetry, MAX_WORKERS);
    const retryRun = [];

    retryChunks.forEach((chunk, i) => {
      retryRun.push(runWorker({ scenarios: chunk, index: i }));
    });

    await Promise.all(retryRun);

    const allResults = loadResults();
    console.log(`✅ Passed so far: ${allResults.filter(r => r.status === 'passed').length}`);
    
    toRetry = getScenariosToRetry(allScenarios, allResults);
  }


    // === STEP 3: GENERATE REPORT ===
    console.log('📊 Generating final HTML report...');
    require('../utils/generateReport');
  })();

}

module.exports = runMainRunner;

// ✅ Allow running directly via CLI
if (require.main === module) {
  runMainRunner();
}