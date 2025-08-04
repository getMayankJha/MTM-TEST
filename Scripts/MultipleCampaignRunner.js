// Scripts/MultipleCampaignRunner.js
const createDriver = require('../utils/driver');
const LoginPage = require('../Pages/LoginPage');
const WorkspacePage = require('../Pages/WorkspacePage');
const CampaignPage = require('../Pages/CampaignPage');
const CampaignFormPage = require('../Pages/CampaignFormPage');
const MultipleCampaignPage = require('../Pages/MultipleCampaignPage');
const config = require('../config');
const { expect } = require('chai');

const newWorkspaceName = 'Timeline Automation'; // Change if needed

(async () => {
  const driver = await createDriver();

  try {
    const loginPage = new LoginPage(driver);
    const workspacePage = new WorkspacePage(driver);
    const campaignPage = new CampaignPage(driver);
    const campaignFormPage = new CampaignFormPage(driver);
    const multipleCampaignPage = new MultipleCampaignPage(driver);

    const email = `${config.username}`;
    const password = `${config.password}`;

    await loginPage.open();
    await loginPage.login(email, password);
    const success = await loginPage.isLoginSuccessful();
    expect(success).to.be.true;

    // Open the target workspace
    console.log(`🔍 Searching for workspace: ${newWorkspaceName}`);
    await workspacePage.searchWorkspaceByName(newWorkspaceName);
    await workspacePage.clickSearchedWorkspaceResultByName(newWorkspaceName);

    // Click New Campaign button
    console.log('🆕 Clicking "New Campaign" button');
    await campaignPage.clickNewButton();
    const formVisible = await campaignPage.isCreateFormVisible();
    expect(formVisible).to.be.true;
    console.log('✅ Campaign form is visible');

    // Run all campaign creation logic
    console.log('🚀 Creating all Product Campaigns...');
    await multipleCampaignPage.runProductCampaignTests({
      campaignFormPage,
      campaignPage,
      newWorkspaceName
    });

    console.log('🚀 Creating all Hallmark Campaigns...');
    await multipleCampaignPage.runHallmarksTests({
      campaignFormPage,
      campaignPage,
      newWorkspaceName
    });

    console.log('\n✅ Successfully created all campaign combinations in workspace:', newWorkspaceName);

  } catch (err) {
    console.error('❌ Error during campaign creation:', err);
  } finally {
    await driver.quit();
  }
})();
