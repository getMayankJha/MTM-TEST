// Scripts/runProjectCreation.js
const createDriver = require('../utils/driver');
const LoginPage = require('../Pages/LoginPage');
const WorkspacePage = require('../Pages/WorkspacePage');
const ProjectCreationPage = require('../Pages/ProjectCreationPage');
const MultipleCampaignPage = require('../Pages/MultipleCampaignPage');
const config = require('../config');
const { expect } = require('chai');

const newWorkspaceName = 'QA Zone 23 July 2025 4';

(async () => {
  const driver = await createDriver();

  try {
    const loginPage = new LoginPage(driver);
    const workspacePage = new WorkspacePage(driver);
    const projectCreationPage = new ProjectCreationPage(driver);
    const multipleCampaignPage = new MultipleCampaignPage(driver);

    const email = `${config.username}`;
    const password = `${config.password}`;

    await loginPage.open();
    await loginPage.login(email, password);
    const success = await loginPage.isLoginSuccessful();
    expect(success).to.be.true;

    let i = 0;
    while (i < 100) {
      // try {
        console.log(`\nCreating Stand Alone Project ${i + 1}...`);

        if (i === 0) {
          // Only do this once at the beginning
          await workspacePage.searchWorkspaceByName(newWorkspaceName);
          await workspacePage.clickSearchedWorkspaceResultByName(newWorkspaceName);
        }

        await projectCreationPage.clickStandaloneAndWaitForForm();
        const onGeneralPage = await projectCreationPage.isOnGeneralInfoPage();
        expect(onGeneralPage).to.be.true;

        await projectCreationPage.uploadRandomProjectLogo();
        const projectName = `Test Project ${i + 1}`;
        await projectCreationPage.enterProjectName(projectName);
        await projectCreationPage.selectStartDate();
        await projectCreationPage.selectEndDate();
        await projectCreationPage.clickNext();

        // Wait and scroll down before returning
        await driver.sleep(2000);
        await driver.executeScript('window.scrollTo(0, document.body.scrollHeight);');
        await driver.sleep(2000);

        await projectCreationPage.returnToProjects();

        const dashboardLoaded = await projectCreationPage.isOnProjectDashboard();
        expect(dashboardLoaded).to.be.true;

        await multipleCampaignPage.selectWorkspaceByPartialName(newWorkspaceName);

        i++; // Only increment if all above passed successfully

      // } 
      // catch (err) {
      //   console.log(`Error on iteration ${i + 1}. Retrying login...`);
      //   console.error(err);

      //   // Re-login and return to workspace
      //   await loginPage.open();
      //   await loginPage.login(email, password);
      //   const success = await loginPage.isLoginSuccessful();
      //   expect(success).to.be.true;

      //   // Reselect the workspace
      //   await workspacePage.searchWorkspaceByName(newWorkspaceName);
      //   await workspacePage.clickSearchedWorkspaceResultByName(newWorkspaceName);

      //   // Loop will retry the same "i" value
      // }
    }

    console.log('\n✅ Successfully created 100 Standalone Projects');

  } catch (err) {
    console.error('❌ Fatal error in project creation script:', err);
  } finally {
    await driver.quit();
  }
})();
