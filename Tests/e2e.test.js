const createDriver = require('../utils/driver');
const LoginPage = require('../Pages/LoginPage');
const WorkspacePage = require('../Pages/WorkspacePage');
const CampaignPage = require('../Pages/CampaignPage');
const CampaignFormPage = require('../Pages/CampaignFormPage');
const MultipleCampaignPage = require('../Pages/MultipleCampaignPage');
const ProjectCreationPage = require('../Pages/ProjectCreationPage');
const ProjectDeletionPage = require('../Pages/ProjectDeletionPage');
const CreativeBriefUploadPage = require('../Pages/CreativeBriefUploadPage');
const CommentAnnotationPage = require('../Pages/CommentAnnotationPage');

const config = require('../config'); 
const runMainRunner = require('../Scripts/ParallelCampaignRunner');
const { getWorkspaceSuffix } = require('../utils/workspaceUtils');


const { expect } = require('chai');

describe('Complete Flow - Master the Monster', function () {
  this.timeout(9000000);

  let driver;
  let loginPage;
  let workspacePage;
  let campaignPage;
  let campaignFormPage;
  let projectCreationPage;
  let projectDeletionPage;
  let multipleCampaignPage;
  let creativeBriefUploadPage;
  let commentAnnotationPage;

  

  before(async () => {
    driver = await createDriver();
    loginPage = new LoginPage(driver);
    workspacePage = new WorkspacePage(driver);
    campaignPage = new CampaignPage(driver);
    campaignFormPage = new CampaignFormPage(driver);
    projectCreationPage = new ProjectCreationPage(driver);
    projectDeletionPage = new ProjectDeletionPage(driver);
    multipleCampaignPage = new MultipleCampaignPage(driver);
    creativeBriefUploadPage = new CreativeBriefUploadPage(driver);
    commentAnnotationPage = new CommentAnnotationPage(driver);
    
    await loginPage.open();
  });

  // after(async () => {
  //   // await driver.quit();
  // });


  it('🚫 Invalid email + blank password → error alert shown', async function () {
    await loginPage.enterWrongEmailAndPassword('InvalidEmail', '');
    await loginPage.validateInvalidEmailError();
    await loginPage.validateInvalidPasswordError();
  });

  it('🚫 Blank email + blank password → error alert shown', async function () {
    await loginPage.enterWrongEmailAndPassword('', '');
    await loginPage.validateInvalidEmailError();
    await loginPage.validateInvalidPasswordError();
  });


  it('🚫 Invalid email + password → error alert shown', async function () {
    await loginPage.enterWrongEmailAndPassword('InvalidEmail', 'password');
    await loginPage.validateInvalidEmailError();
  });


  it('🚫 Blank email + filled password → error alert shown', async function () {
    await loginPage.enterWrongEmailAndPassword('', 'password');
    await loginPage.validateInvalidEmailError();
  });
  

  it('🔐 Valid creds → logged in!', async () => {
    const email = `${config.username}`; // Use config for email
    const password = `${config.password}`; // Use config for password

    await loginPage.login(email, password);
    const success = await loginPage.isLoginSuccessful();
    expect(success).to.be.true;
  });

  it('🧱 New workspace → built!', async () => {
    // await workspacePage.navigateToWorkspaces();
    await workspacePage.clickCreateWorkspaceButton();

    const onCreatePage = await workspacePage.isOnCreateWorkspacePage();
    expect(onCreatePage).to.be.true;

    await workspacePage.uploadRandomWorkspaceLogo();
    const workspaceName = `Test Zone ${getWorkspaceSuffix()}`;
    await workspacePage.enterWorkspaceName(workspaceName);
    await workspacePage.saveWorkspace();

    await new Promise(resolve => setTimeout(resolve, 1500)); // wait 1.5s for toast to appear

    const toastVisible = await workspacePage.isSuccessToastVisible();
    expect(toastVisible).to.be.true;
  });

  it('🗑️ Workspace deleted', async () => {
    await workspacePage.deleteWorkspace();
    const deleted = await workspacePage.isWorkspaceDeleted();
    expect(deleted).to.be.true;
  });

  let newWorkspaceName = ''; // declare at top for access

  it('🔁 Re-created workspace', async () => {
    await workspacePage.clickCreateWorkspaceButton();

    const onCreatePage = await workspacePage.isOnCreateWorkspacePage();
    expect(onCreatePage).to.be.true;

    await workspacePage.uploadRandomWorkspaceLogo();
    newWorkspaceName = `QA Zone ${getWorkspaceSuffix()}`;
    await workspacePage.enterWorkspaceName(newWorkspaceName);
    await workspacePage.saveWorkspace();

    const toastVisible = await workspacePage.isSuccessToastVisible();
    expect(toastVisible).to.be.true;

    console.log(`New workspace created: ${newWorkspaceName}`);

    // Manually navigate back to workspace list page
    await workspacePage.navigateToWorkspaces();

    const currentUrl = await driver.getCurrentUrl();
    expect(currentUrl).to.include('/workspaces');
  });

  it('🔍 Locate & launch the new workspace', async () => {
    await workspacePage.searchWorkspaceByName(newWorkspaceName);
    await workspacePage.clickSearchedWorkspaceResultByName(newWorkspaceName);

    // await workspacePage.searchWorkspaceByName("QA Zone 31 July 2025 1");
    // await workspacePage.clickSearchedWorkspaceResultByName("QA Zone 31 July 2025 1");

    const navigated = await workspacePage.isOnCampaignDrivePage();
    expect(navigated).to.be.true;
  });

  it('➕ Hit “New” → Open Campaign Form', async () => {

    // Workspace name is hardcoded for this test without creating a new one
    // await workspacePage.searchWorkspaceByName("New Workspace 1750949047099");
    // await workspacePage.clickSearchedWorkspaceResultByName("New Workspace 1750949047099");

    await campaignPage.clickNewButton();
    const formVisible = await campaignPage.isCreateFormVisible();
    expect(formVisible).to.be.true;
  });


  it('📝 Complete campaign form → Go next', async () => {
    await campaignFormPage.uploadRandomCampaignLogo();
    await campaignFormPage.fillCampaignName();
    await campaignFormPage.fillProductName();
    await campaignFormPage.chooseProductCampaign();
    await campaignFormPage.selectProductLaunchType();
    await campaignFormPage.selectComplexity();
    await campaignFormPage.selectCampaignType();
    await campaignFormPage.markPOSMYes();
    await campaignFormPage.selectProductTypeRadio();
    await campaignFormPage.selectExpectedMADDate();
    await campaignFormPage.markThreeStarProjectYes();
    await campaignFormPage.clickNextButton();

    const headingVisible = await campaignFormPage.isCampaignNameHeadingVisible();
    expect(headingVisible).to.be.true;
  });


  it('Timeline card → All milestones extraction and verification', async () => {
     console.log('✅ Campaign form submitted, waiting for recap page...')
     const actualMilestones = await campaignPage.extractAllMilestonesFromTimelineCard();
     console.log('📊 Milestones extracted successfully');

     await campaignPage.compareMilestonesWithExpected({
        productLaunchType: "Product Launch China Normal Cosmetics",
        complexity: "1T/2T",
        campaignType: "Standard",
        posm: "Yes-DMI", // Raw input value; normalization will happen inside the function
      }, actualMilestones);
  });


  it('🔁 Hit GO TO DRIVE CAMPAIGN → Land on Dashboard', async () => {
    const redirectedUrl = await campaignPage.clickRecapAndWaitForNewPage();
    if (!redirectedUrl.includes('dashboard')) {
      throw new Error('Did not reach expected dashboard page');
    }
  });


  it('🛠️ New Drive Campaign Project → Created & Ready', async () => {

    await projectCreationPage.clickDriveNewProjectButton();
    const onGeneralPage = await projectCreationPage.isOnGeneralInfoPage();
    expect(onGeneralPage).to.be.true;

    await projectCreationPage.uploadRandomProjectLogo();
    const projectName = `Test Campaign Drive Project`;
    await projectCreationPage.enterProjectName(projectName);
    await projectCreationPage.selectRelatedMilestone();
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
  });


  it('🗂️ Create folder, subfolder & upload file in Creative Brief (Campaign > Project)', async () => {
    await creativeBriefUploadPage.waitForPageLoad();
    await creativeBriefUploadPage.clickCreativeBriefSection();

    await creativeBriefUploadPage.clickAddFolder();
    const folderName = await creativeBriefUploadPage.fillFolderNameAndSave();

    console.log('Created Folder:', folderName);

    await creativeBriefUploadPage.clickAddSubfolder();
    const subfolderName = await creativeBriefUploadPage.fillSubfolderName();

    console.log('Created Subfolder:', subfolderName);

    await creativeBriefUploadPage.uploadFilesToSubfolder();
  });



  it('💬🖍️ Comment + draw annotations on uploaded file', async () => {
    const comment = `Test Comment}`;

    // Click image and open comment UI
    await commentAnnotationPage.clickImageInSubfolder();
    await commentAnnotationPage.waitForCommentButtonAndClick();
    await driver.sleep(30000); // Wait for image and scan to finish

    // Perform normal comment
    await commentAnnotationPage.waitForCommentAreaAndEnterComment(comment);
    await driver.sleep(5000);
    const isVisible = await commentAnnotationPage.isCommentPresent(comment);
    console.log('Comment visible and added to list:', isVisible);
    expect(isVisible).to.be.true;

    await commentAnnotationPage.dismissUploadConfirmations();

    //Perform annotation
    await commentAnnotationPage.clickAnnotationButton();
    await commentAnnotationPage.selectAnnotationToolAndColor();
    await commentAnnotationPage.drawOnImage();
    await commentAnnotationPage.waitForCommentAreaAndEnterComment("Annotation comment");
    await driver.sleep(5000);

    const isAnnotationCommentVisible = await commentAnnotationPage.isCommentPresent("Annotation comment");
    console.log('Annotation comment visible:', isAnnotationCommentVisible);
    expect(isAnnotationCommentVisible).to.be.true;


      const shapes = [
        'rect', 'circle', 'arrow', 
        'freeDraw'
      ];
    const colors = ['red', 'blue', 'green', 'yellow'];

    for (const shape of shapes) {
      for (const color of colors) {
        console.log(`Drawing ${shape} with ${color}`);
        await commentAnnotationPage.clickAnnotationButton();
        await commentAnnotationPage.selectAnnotationShapeAndColor(shape, color);
        await commentAnnotationPage.drawOnImage(); // for freeDraw, same motion works
        const annotationComment = `Comment ${shape}-${color}`;
        await commentAnnotationPage.waitForCommentAreaAndEnterComment(annotationComment);
        await driver.sleep(2000);
        expect(await commentAnnotationPage.isCommentPresent(annotationComment)).to.be.true;
      }
    }

  });


  it('🗑️ Delete Drive Campaign Project', async () => {
    await workspacePage.navigateToWorkspaces();
    await workspacePage.searchWorkspaceByName(newWorkspaceName);
    await workspacePage.clickSearchedWorkspaceResultByName(newWorkspaceName);

    // await workspacePage.searchWorkspaceByName("QA Zone 24 July 2025 4");
    // await workspacePage.clickSearchedWorkspaceResultByName("QA Zone 24 July 2025 4");

    await campaignPage.clickCampaignCardByName();

    await driver.sleep(10000); // Wait for campaign card to load
    await projectDeletionPage.markAllProjectsInCampaignAsCompleted();
    await projectDeletionPage.archiveAllProjectsInCampaign();
    await projectDeletionPage.goToCampaignProjectArchivedTab();
    await projectDeletionPage.deleteAllProjectsInCampaign();

  });


  it('🛠️ Create stand alone project', async () => {

    await workspacePage.navigateToWorkspaces();
    await workspacePage.searchWorkspaceByName(newWorkspaceName);
    await workspacePage.clickSearchedWorkspaceResultByName(newWorkspaceName);

    // await workspacePage.searchWorkspaceByName("New Workspace 1751963323247");
    // await workspacePage.clickSearchedWorkspaceResultByName("New Workspace 1751963323247");
    
    await projectCreationPage.clickStandaloneAndWaitForForm();
    const onGeneralPage = await projectCreationPage.isOnGeneralInfoPage();
    expect(onGeneralPage).to.be.true;

    await projectCreationPage.uploadRandomProjectLogo();
    const projectName = `Test Stand Alone Project`;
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

  });


  it('📁 Standalone Project: Folder ➕ Subfolder ➕ File Upload (Creative Brief)', async () => {
    await creativeBriefUploadPage.waitForPageLoad();
    await creativeBriefUploadPage.clickCreativeBriefSection();

    await creativeBriefUploadPage.clickAddFolder();
    const folderName = await creativeBriefUploadPage.fillFolderNameAndSave();

    console.log('Created Folder:', folderName);

    await creativeBriefUploadPage.clickAddSubfolder();
    const subfolderName = await creativeBriefUploadPage.fillSubfolderName();


    await creativeBriefUploadPage.uploadFilesToSubfolder();

    console.log('Created Subfolder:', subfolderName);

  });



  it('🖍️ Image Comment & Annotation Flow (Upload ➜ Interact)', async () => {
    const comment = `Test Comment`;

    // Click image and open comment UI
    await commentAnnotationPage.clickImageInSubfolder();
    await commentAnnotationPage.waitForCommentButtonAndClick();
    await driver.sleep(30000); // Wait for image and scan to finish

    // Perform normal comment
    await commentAnnotationPage.waitForCommentAreaAndEnterComment(comment);
    await driver.sleep(5000);
    const isVisible = await commentAnnotationPage.isCommentPresent(comment);
    console.log('Comment visible and added to list:', isVisible);
    expect(isVisible).to.be.true;

    await commentAnnotationPage.dismissUploadConfirmations();

    //Perform annotation
    await commentAnnotationPage.clickAnnotationButton();
    await commentAnnotationPage.selectAnnotationToolAndColor();
    await commentAnnotationPage.drawOnImage();
    await commentAnnotationPage.waitForCommentAreaAndEnterComment("Annotation comment");
    await driver.sleep(5000);

    const isAnnotationCommentVisible = await commentAnnotationPage.isCommentPresent("Annotation comment");
    console.log('Annotation comment visible:', isAnnotationCommentVisible);
    expect(isAnnotationCommentVisible).to.be.true;


      const shapes = [
        'rect', 'circle', 'arrow', 
        'freeDraw'
      ];
    const colors = ['red', 'blue', 'green', 'yellow'];

    for (const shape of shapes) {
      for (const color of colors) {
        console.log(`Drawing ${shape} with ${color}`);
        await commentAnnotationPage.clickAnnotationButton();
        await commentAnnotationPage.selectAnnotationShapeAndColor(shape, color);
        await commentAnnotationPage.drawOnImage(); // for freeDraw, same motion works
        const annotationComment = `Comment ${shape}-${color}`;
        await commentAnnotationPage.waitForCommentAreaAndEnterComment(annotationComment);
        await driver.sleep(2000);
        expect(await commentAnnotationPage.isCommentPresent(annotationComment)).to.be.true;
      }
    }

  });


  it('🗑️ Delete Standalone Project', async () => {
    await workspacePage.navigateToWorkspaces();
    await workspacePage.searchWorkspaceByName(newWorkspaceName);
    await workspacePage.clickSearchedWorkspaceResultByName(newWorkspaceName);

    // await workspacePage.searchWorkspaceByName("QA Zone 24 July 2025 9");
    // await workspacePage.clickSearchedWorkspaceResultByName("QA Zone 24 July 2025 9");

    await projectDeletionPage.markAllProjectsInWorkspaceAsCompleted();
    await projectDeletionPage.archiveAllProjectsInWorkspace();
    await projectDeletionPage.goToStandAloneArchivedTab();
    await projectDeletionPage.deleteAllProjectsInWorkspace();
  });


  it('🗑️ Delete Campaign', async () => {

    await workspacePage.navigateToWorkspaces();
    await workspacePage.searchWorkspaceByName(newWorkspaceName);
    await workspacePage.clickSearchedWorkspaceResultByName(newWorkspaceName);

    // await workspacePage.searchWorkspaceByName("QA Zone 24 July 2025 19");
    // await workspacePage.clickSearchedWorkspaceResultByName("QA Zone 24 July 2025 19");

    await campaignPage.deleteCampaignFromCardByName("Test Campaign");

    await driver.sleep(2000); // Wait for deletion to complete
  });


  it('🧹 Auto-delete All Empty Workspaces (Name Match)', async () => {
    await workspacePage.navigateToWorkspaces();
    await workspacePage.deleteAllEmptyWorkspacesWithName('QA Zone');
  });


  // it('🚀 Parallel Execution: All Campaign Scenarios', async function () {
  //   this.timeout(6000000); 
  //   await runMainRunner();
  // });



});
