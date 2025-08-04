// Scripts/ProjectDeletionRunner.js
const createDriver = require('../utils/driver');
const LoginPage = require('../Pages/LoginPage');
const WorkspacePage = require('../Pages/WorkspacePage');
const ProjectDeletionPage = require('../Pages/ProjectDeletionPage');
const config = require('../config');

const { expect } = require('chai');

(async () => {
  const driver = await createDriver();

  try {
    const loginPage = new LoginPage(driver);
    const workspacePage = new WorkspacePage(driver);
    const projectDeletionPage = new ProjectDeletionPage(driver);

    await loginPage.open();

    const email = `${config.username}`; // Use config for email
    const password = `${config.password}`; // Use config for password

    await loginPage.login(email, password);
    const success = await loginPage.isLoginSuccessful();
    expect(success).to.be.true;

    await workspacePage.searchWorkspaceByName("QA Zone 23 July 2025 4");
    await workspacePage.clickSearchedWorkspaceResultByName("QA Zone 23 July 2025 4");

    await projectDeletionPage.markAllProjectsInWorkspaceAsCompleted();
    await projectDeletionPage.archiveAllProjectsInWorkspace();
    await projectDeletionPage.goToStandAloneArchivedTab();
    await projectDeletionPage.deleteAllProjectsInWorkspace();

  } catch (err) {
    console.error('❌ Error in deletion flow:', err);
  } finally {
    await driver.quit();
  }
})();
