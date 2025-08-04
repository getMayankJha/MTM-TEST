// Pages/ProjectCreationPage.js
const { By, until } = require('selenium-webdriver');
const path = require('path');
const { uploadRandomImageFromFolder } = require('../utils/uploadUtils');

class ProjectCreationPage {
  constructor(driver) {
    this.driver = driver;

    // Common selectors
    this.newProjectButtonDrive = By.css(
      'mtm-campaign-overview .project-nav-tabs .tab-item button'
    );
    this.newProjectButtonStandalone = By.xpath("//button[contains(@class, 'btn-new-project') and contains(., 'New Project')]");

    this.generalInfoHeader = By.css('mtm-project-company .general-information-container label');
    this.projectNameInput = By.css('input[placeholder="Project Name"]');
    this.startDateInput = By.css('input[placeholder="Start Date"]');
    this.endDateInput = By.css('input[placeholder="End Date"]');
    this.nextButton = By.css('div.w-100.footer-content > div > button > span');
    this.returnToProjectsBtn = By.xpath('//mtm-project-company//button[span[contains(text(), "Return to projects")]]');
    this.projectDashboardSelector = By.css('kpf-tree-widget');
    this.milestoneDropdown = By.css('select[formcontrolname="milestoneId"]');

    this.targetUrlPart = 'projects/new';
    this.maxRetries = 3;
  }

  // Stand-alone project launcher
  async waitAndClickStandaloneNewProjectButton() {
    await this.driver.sleep(2000); // for animation
    let button;

    try {
      button = await this.driver.wait(
        until.elementLocated(this.newProjectButtonStandalone), 10000
      );
      await this.driver.wait(until.elementIsVisible(button), 5000);
      await button.click();
    } catch (err) {
      if (err.name === 'StaleElementReferenceError') {
        console.warn('Retrying stale element...');
        button = await this.driver.wait(
          until.elementLocated(this.newProjectButtonStandalone), 10000
        );
        await this.driver.wait(until.elementIsVisible(button), 5000);
        await button.click();
      } else {
        throw err;
      }
    }
  }

  async waitForRedirectToProjectForm() {
    await this.driver.wait(
      async () => {
        const url = await this.driver.getCurrentUrl();
        return url.includes(this.targetUrlPart);
      },
      15000,
      'Did not redirect to project creation page'
    );
    return await this.driver.getCurrentUrl();
  }

  async clickStandaloneAndWaitForForm() {
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        // console.log(`Attempt ${attempt}: clicking Standalone New Project`);
        await this.waitAndClickStandaloneNewProjectButton();
        const url = await this.waitForRedirectToProjectForm();
        return url;
      } catch (err) {
        console.warn(`Attempt ${attempt} failed: ${err.message}`);
        if (attempt === this.maxRetries) throw err;
        await this.driver.sleep(1000);
      }
    }
  }

  // Drive project launcher
  async clickDriveNewProjectButton() {
    const btn = await this.driver.wait(until.elementLocated(this.newProjectButtonDrive), 10000);
    await this.driver.wait(until.elementIsVisible(btn), 5000);
    await btn.click();
  }

  // Project creation steps
  async isOnGeneralInfoPage() {
    const header = await this.driver.wait(until.elementLocated(this.generalInfoHeader), 10000);
    const text = await header.getText();
    return text.includes('General Information');
  }

  async uploadRandomProjectLogo() {
    const folder = path.resolve(__dirname, '../supportedTestFiles/logoOrPictures');
    const selector = By.css('input[type="file"].input-file'); // same as campaign

    // Step 1: Upload random image
    await uploadRandomImageFromFolder(this.driver, folder, selector);

    // Step 2: Handle "Save" in popup
    const saveButtonSelector = By.css('button.btn.btn-lg.btn-danger');

    try {
        const saveButton = await this.driver.wait(
        until.elementLocated(saveButtonSelector),
        10000,
        'Save button in popup not found after uploading project logo'
        );
        await this.driver.wait(until.elementIsVisible(saveButton), 5000);
        await this.driver.wait(until.elementIsEnabled(saveButton), 5000);

        await saveButton.click();
        // console.log('✅ Project logo uploaded and saved.');
    } catch (err) {
        console.warn('⚠️ Save button after project logo upload not found or not clickable:', err.message);
    }
 }


  async enterProjectName(name) {
    const input = await this.driver.wait(until.elementLocated(this.projectNameInput), 10000);
    await input.clear();
    await input.sendKeys(name);
  }

  async selectStartDate(dateString = "2025-06-08") {
    const input = await this.driver.wait(until.elementLocated(this.startDateInput), 10000);
    await this.driver.wait(until.elementIsVisible(input), 5000);
    await input.clear();
    await input.sendKeys(dateString);
  }

  async selectEndDate(dateString = "2025-06-15") {
    const input = await this.driver.wait(until.elementLocated(this.endDateInput), 10000);
    await this.driver.wait(until.elementIsVisible(input), 5000);
    await input.clear();
    await input.sendKeys(dateString);
  }

  async selectRelatedMilestone() {
    const selectElement = await this.driver.wait(until.elementLocated(this.milestoneDropdown), 10000);
    await this.driver.wait(until.elementIsVisible(selectElement), 5000);
    await this.driver.wait(until.elementIsEnabled(selectElement), 5000);

    let options = [];
    let retries = 0;
    while (retries < 10) {
      options = await selectElement.findElements(By.css('option'));
      if (options.length > 1) break;
      await this.driver.sleep(500);
      retries++;
    }

    if (options.length <= 1) throw new Error('No valid milestone options found.');

    const randomIndex = Math.floor(Math.random() * (options.length - 1)) + 1;
    const value = await options[randomIndex].getAttribute('value');

    await this.driver.executeScript(`
      const select = arguments[0];
      const value = arguments[1];
      select.value = value;
      select.dispatchEvent(new Event('change'));
    `, selectElement, value);
  }

  async clickNext() {
    const btn = await this.driver.wait(until.elementLocated(this.nextButton), 10000);
    await btn.click();
  }

  async returnToProjects(maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        await this.driver.sleep(3000);
        const button = await this.driver.wait(until.elementLocated(this.returnToProjectsBtn), 10000);
        await this.driver.executeScript("arguments[0].scrollIntoView({behavior: 'smooth', block: 'center'});", button);
        await this.driver.wait(until.elementIsVisible(button), 10000);
        await this.driver.wait(until.elementIsEnabled(button), 10000);
        await button.click();
        await this.driver.sleep(4000);
        await this.driver.wait(until.elementLocated(this.projectDashboardSelector), 10000);
        return;
      } catch (err) {
        console.warn(`Return to Projects attempt ${attempt} failed: ${err.message}`);
        if (attempt === maxRetries) throw err;
        await this.driver.sleep(2000);
      }
    }
  }

  async isOnProjectDashboard(timeout = 10000) {
    try {
      await this.driver.wait(until.elementLocated(this.projectDashboardSelector), timeout);
      return true;
    } catch {
      return false;
    }
  }


}

module.exports = ProjectCreationPage;

