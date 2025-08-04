// utils/campaignRunner.js
const { expect } = require('chai');
const LoginPage = require('../Pages/LoginPage');
const WorkspacePage = require('../Pages/WorkspacePage');
const CampaignPage = require('../Pages/CampaignPage');
const CampaignFormPage = require('../Pages/CampaignFormPage');
const MultipleCampaignPage = require('../Pages/MultipleCampaignPage');

// --- Campaign Scenario Generators ---
function normalizeName(str) {
  return str.replace(/\s+/g, ' ').trim();
}

function generateProductCampaignScenarios() {
  const productLaunchMapping = {
    'Product Launch China Normal Cosmetics': ['1T/2T'
      // , '3T/4T', '3T', '4T'
    ],
    // 'Product Launch China Special Cosmetics': ['1T/2T', '3T', '4T'],
    // 'Product Launch China Special Cosmetics with Nano': ['1T/2T', '3T', '4T'],
    // 'Product Launch not in China': ['1T/2T', '3T/4T', '3T', '4T'],
    // 'No Product Launch Only Campaign': [] // No complexity
  };

  const campaignTypeMapping = {
    default: ['Standard'
      // , 'New Territory', 'No dedicated campaign'
    ],
    'No Product Launch Only Campaign': ['Standard', 'New Territory', 'No dedicated campaign', 'Asset Reddit']
  };

  const threeStarOptions = ['Yes', 'No'];
  const scenarios = [];

  for (const launchType of Object.keys(productLaunchMapping)) {
    const complexities = productLaunchMapping[launchType].length > 0 ? productLaunchMapping[launchType] : [null];
    const campaignTypes = campaignTypeMapping[launchType] || campaignTypeMapping.default;

    for (const complexity of complexities) {
      for (const campaignType of campaignTypes) {
        const supportsPOSM = !['No dedicated campaign', 'Asset Reddit'].includes(campaignType);
        const posmOptions = supportsPOSM ? [
          // 'No', 
          'Yes-DMI', 
          // 'Yes-Local'
        ] : ['None'];

        for (const posm of posmOptions) {
          for (const threeStar of threeStarOptions) {
            scenarios.push({
              type: 'product',
              launchType,
              complexity,
              campaignType,
              posmOption: posm,
              threeStarOption: threeStar,
              name: normalizeName(`${launchType} | ${complexity || 'N/A'} | ${campaignType} | ${posm} | ${threeStar}`)
            });
          }
        }
      }
    }
  }

  return scenarios;
}

function generateHallmarkCampaignScenarios() {
  const hallmarksTypes = [
    // 'Global Hallmarks',
    // 'Holiday',
    // 'China Specific Hallmarks'
  ];

  const scenarios = [];
  const threeStarOptions = ['Yes', 'No'];

  for (const hallmarkType of hallmarksTypes) {
    const skipSetPOSM = hallmarkType === 'Holiday';
    let collectors = [];

    if (hallmarkType === 'Global Hallmarks') {
      collectors = ['No', 'Yes, Include for China','Yes, but NOT for China'];
    } else if (hallmarkType === 'Holiday') {
      collectors = ['Yes, Include for China', 'Yes, but NOT for China'];
    } else if (hallmarkType === 'China Specific Hallmarks') {
      collectors = ['Yes', 'No'];
    }

    const setOptions = skipSetPOSM ? [null] : ['No', 'Yes, DMI Produced', 'Yes, locally produced'];
    const posmOptions = skipSetPOSM
      ? [null]
      : (hallmarkType === 'China Specific Hallmarks'
        ? ['No', 'Yes, locally produced']
        : ['No', 'Yes, DMI Produced', 'Yes, locally produced']);

    for (const collector of collectors) {
      const complexities = collector === 'No' ? ['N/A'] : ['1T/2T', '3T'];

      for (const complexity of complexities) {
        for (const set of setOptions) {
          for (const posm of posmOptions) {
            for (const threeStar of threeStarOptions) {
              scenarios.push({
                type: 'hallmark',
                hallmarkType,
                collector,
                complexity,
                setOption: set,
                posmOption: posm,
                threeStarOption: threeStar,
                name: normalizeName(`${hallmarkType} | ${collector} | ${complexity} | ${set || 'Auto'} | ${posm || 'Auto'} | ${threeStar}`)
              });
            }
          }
        }
      }
    }
  }

  return scenarios;
}

// --- Scenario Execution ---
async function runScenario(driver, scenario) {
  const workspacePage = new WorkspacePage(driver);
  const campaignPage = new CampaignPage(driver);
  const campaignFormPage = new CampaignFormPage(driver);
  const multipleCampaignPage = new MultipleCampaignPage(driver);

  await workspacePage.searchWorkspaceByName("New Workspace 1");
  await workspacePage.clickSearchedWorkspaceResultByName("New Workspace 1");

  await campaignPage.clickNewButton();
  const formVisible = await campaignPage.isCreateFormVisible();
  expect(formVisible).to.be.true;

  if (scenario.type === 'product') {
    await multipleCampaignPage.runSingleProductCampaign(scenario, {
      campaignFormPage,
      campaignPage,
      workspacePage
    });
  } else {
    await multipleCampaignPage.runSingleHallmarkCampaign(scenario, {
      campaignFormPage,
      campaignPage,
      workspacePage
    });
  }

  await workspacePage.navigateToWorkspaces();
}

module.exports = {
  generateProductCampaignScenarios,
  generateHallmarkCampaignScenarios,
  runScenario
};
