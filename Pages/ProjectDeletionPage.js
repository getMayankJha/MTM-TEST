const { By, until } = require('selenium-webdriver');

class ProjectCreationPage {
  constructor(driver) {
    this.driver = driver;
    this.maxRetries = 3;
  }



  async markAllProjectsInWorkspaceAsCompleted() {
    const projectCardSelector = By.xpath("//div[contains(@class, 'card') and contains(@class, 'shadow-sm') and contains(@class, 'position-relative')]");
    const completionDateLabel = By.xpath("//label[contains(text(), 'Completion Date')]");
    const continueButton = By.xpath("//button[contains(text(), 'Continue') and contains(@class, 'b-mtm-green')]");
    const completedStatusDisplay = By.xpath("//div[contains(@class, 'project-status') and contains(@class, 'COMPLETED')]//span[text()='Completed']");

    const cards = await this.driver.wait(until.elementsLocated(projectCardSelector), 10000);
    console.log(`🔍 Found ${cards.length} project(s) to process.`);

    for (const [i, card] of cards.entries()) {
      try {
        const statusTextEl = await card.findElement(By.css('.status-text'));
        const status = (await statusTextEl.getText()).trim().toLowerCase();

        if (status === 'completed') {
          console.log(`✅ Project ${i + 1} already completed, skipping.`);
          continue;
        }

        console.log(`🔄 Project ${i + 1} is "${status}", updating to completed...`);
        const dropdown = await card.findElement(By.css('button.project-status-dropdown'));
        await dropdown.click();

        const completedOption = await card.findElement(
          By.xpath(".//div[contains(@class, 'project-status-display') and contains(@class, 'COMPLETED')]//span[text()='Completed']")
        );
        await this.driver.wait(until.elementIsVisible(completedOption), 5000);
        await completedOption.click();

        await this.driver.wait(until.elementLocated(completionDateLabel), 5000);
        const continueBtn = await this.driver.wait(until.elementLocated(continueButton), 5000);
        await this.driver.wait(until.elementIsVisible(continueBtn), 5000);
        await continueBtn.click();

        await this.driver.wait(until.elementLocated(completedStatusDisplay), 7000);
        console.log(`🎉 Project ${i + 1} marked as completed.`);
      } catch (err) {
        console.warn(`⚠️ Failed processing project ${i + 1}: ${err.message}`);
      }
    }

    console.log('✅ Finished marking all applicable projects as completed.');
  }


    async markAllProjectsInCampaignAsCompleted() {
    const projectCardSelector = By.xpath("//div[contains(@class, 'project-item') and contains(@class, 'pointer')]");
    const completionDateLabel = By.xpath("//label[contains(text(), 'Completion Date')]");
    const continueButton = By.xpath("//button[contains(text(), 'Continue') and contains(@class, 'b-mtm-green')]");
    const completedStatusDisplay = By.xpath("//div[contains(@class, 'project-status') and contains(@class, 'COMPLETED')]//span[text()='Completed']");

    const cards = await this.driver.wait(until.elementsLocated(projectCardSelector), 10000);
    console.log(`🔍 Found ${cards.length} project(s) to process.`);

    for (const [i, card] of cards.entries()) {
      try {
        const statusTextEl = await card.findElement(By.css('.status-text'));
        const status = (await statusTextEl.getText()).trim().toLowerCase();

        if (status === 'completed') {
          console.log(`✅ Project ${i + 1} already completed, skipping.`);
          continue;
        }

        console.log(`🔄 Project ${i + 1} is "${status}", updating to completed...`);
        const dropdown = await card.findElement(By.css('button.project-status-dropdown'));
        await dropdown.click();

        const completedOption = await card.findElement(
          By.xpath(".//div[contains(@class, 'project-status-display') and contains(@class, 'COMPLETED')]//span[text()='Completed']")
        );
        await this.driver.wait(until.elementIsVisible(completedOption), 5000);
        await completedOption.click();

        await this.driver.wait(until.elementLocated(completionDateLabel), 5000);
        const continueBtn = await this.driver.wait(until.elementLocated(continueButton), 5000);
        await this.driver.wait(until.elementIsVisible(continueBtn), 5000);
        await continueBtn.click();

        await this.driver.wait(until.elementLocated(completedStatusDisplay), 7000);
        console.log(`🎉 Project ${i + 1} marked as completed.`);
      } catch (err) {
        console.warn(`⚠️ Failed processing project ${i + 1}: ${err.message}`);
      }
    }

    console.log('✅ Finished marking all applicable projects as completed.');
  }

  async archiveAllProjectsInWorkspace() {
    const projectCardSelector = By.xpath("//div[contains(@class, 'card') and contains(@class, 'shadow-sm') and contains(@class, 'position-relative')]");

    while (true) {
      const projectCards = await this.driver.findElements(projectCardSelector);
      if (projectCards.length === 0) {
        console.log("✅ All projects have been archived.");
        break;
      }

      const currentCard = projectCards[0];

      try {
        await this.driver.executeScript("arguments[0].scrollIntoView(true);", currentCard);
        await this.driver.sleep(500);

        const nameSpan = await currentCard.findElement(By.css("span.f-14._700.c-full-black._1-line-text-ellipsis"));
        const projectName = (await nameSpan.getText()).trim();
        console.log(`📝 Archiving: ${projectName}`);

        const cardId = await currentCard.getId();

        const threeDotIcon = await currentCard.findElement(By.xpath(".//div[contains(@class, 'three-dot-icon')]"));
        await this.driver.wait(until.elementIsVisible(threeDotIcon), 5000);
        await this.driver.sleep(300);
        await threeDotIcon.click();

        const archiveOptions = await this.driver.findElements(By.css("div.dropdown-item.col.pointer span.ml-2"));
        for (const option of archiveOptions) {
          const text = await option.getText();
          if (text.trim().toUpperCase() === 'ARCHIVE') {
            await option.click();
            break;
          }
        }

        const yesButton = By.xpath("//button[contains(@class, 'btn-confirm') and contains(text(), 'Yes')]");
        await this.driver.wait(until.elementLocated(yesButton), 10000);
        await this.driver.findElement(yesButton).click();

        await this.driver.wait(async () => {
          const stillPresentCards = await this.driver.findElements(projectCardSelector);
          const remainingIds = await Promise.all(stillPresentCards.map(card => card.getId()));
          return !remainingIds.includes(cardId);
        }, 10000, `❌ Project "${projectName}" did not disappear after archiving.`);

        console.log(`✅ Archived: ${projectName}`);
      } catch (err) {
        console.error(`❌ Failed to archive a project:`, err.message);
      }
    }
  }


    async archiveAllProjectsInCampaign() {
    const projectCardSelector = By.xpath("//div[contains(@class, 'project-item') and contains(@class, 'pointer')]");

    while (true) {
      const projectCards = await this.driver.findElements(projectCardSelector);
      if (projectCards.length === 0) {
        console.log("✅ All projects have been archived.");
        break;
      }

      const currentCard = projectCards[0];

      try {
        await this.driver.executeScript("arguments[0].scrollIntoView(true);", currentCard);
        await this.driver.sleep(500);

        const nameSpan = await currentCard.findElement(By.xpath(".//label[contains(@class, 'project-info-title')]"));
        const projectName = (await nameSpan.getText()).trim();
        console.log(`📝 Archiving: ${projectName}`);

        const cardId = await currentCard.getId();

        const threeDotIcon = await currentCard.findElement(By.xpath(".//div[contains(@class, 'three-dot-icon')]"));
        await this.driver.wait(until.elementIsVisible(threeDotIcon), 5000);
        await this.driver.sleep(300);
        await threeDotIcon.click();

        const archiveOptions = await this.driver.findElements(
          By.xpath("//div[contains(@class,'col') and contains(@class,'pointer')]//span[normalize-space(text())='Archive']")
        );

        for (const option of archiveOptions) {
          const text = await option.getText();
          if (text.trim().toUpperCase() === 'ARCHIVE') {
            await option.click();
            break;
          }
        }

        const yesButton = By.xpath("//button[contains(@class, 'btn-confirm') and normalize-space(.)='Yes']");
        await this.driver.wait(until.elementLocated(yesButton), 10000);
        await this.driver.findElement(yesButton).click();

        await this.driver.wait(async () => {
          const stillPresentCards = await this.driver.findElements(projectCardSelector);
          const remainingIds = await Promise.all(stillPresentCards.map(card => card.getId()));
          return !remainingIds.includes(cardId);
        }, 10000, `❌ Project "${projectName}" did not disappear after archiving.`);

        console.log(`✅ Archived: ${projectName}`);
      } catch (err) {
        console.error(`❌ Failed to archive a project:`, err.message);
      }
    }
  }

  async goToStandAloneArchivedTab() {
    const archivedTabXPath = "(//span[text()='Archived'])[3]";

    try {
      const archivedTabElement = await this.driver.wait(
        until.elementLocated(By.xpath(archivedTabXPath)),
        10000
      );

      await this.driver.executeScript("arguments[0].scrollIntoView(true);", archivedTabElement);
      await this.driver.wait(until.elementIsVisible(archivedTabElement), 5000);
      await archivedTabElement.click();

      console.log("✅ Clicked 'Archived' tab under Stand-alone Projects section.");
    } catch (err) {
      console.error("❌ Failed to click Archived tab in Stand-alone Projects:", err.message);
    }
  }

    async goToCampaignProjectArchivedTab() {
    const archivedTabXPath = "(//span[text()='Archived'])";

    try {
      const archivedTabElement = await this.driver.wait(
        until.elementLocated(By.xpath(archivedTabXPath)),
        10000
      );

      await this.driver.executeScript("arguments[0].scrollIntoView(true);", archivedTabElement);
      await this.driver.wait(until.elementIsVisible(archivedTabElement), 5000);
      await archivedTabElement.click();

      console.log("✅ Clicked 'Archived' tab under Stand-alone Projects section.");
    } catch (err) {
      console.error("❌ Failed to click Archived tab in Stand-alone Projects:", err.message);
    }
  }

  async deleteAllProjectsInWorkspace() {
    const projectCardSelector = By.xpath("//div[contains(@class, 'card') and contains(@class, 'shadow-sm') and contains(@class, 'position-relative')]");
    const yesButton = By.xpath("//button[contains(@class, 'btn-confirm') and contains(text(), 'Yes')]");

    let firstRun = true;

    while (true) {
      if (firstRun) {
        await this.driver.wait(until.elementsLocated(projectCardSelector), 10000);
        firstRun = false;
      }

      const projectCards = await this.driver.findElements(projectCardSelector);
      if (projectCards.length === 0) {
        console.log("✅ All projects have been deleted.");
        break;
      }

      const currentCard = projectCards[0];

      try {
        await this.driver.executeScript("arguments[0].scrollIntoView(true);", currentCard);
        await this.driver.sleep(500);

        const nameSpan = await currentCard.findElement(By.css("span.f-14._700.c-full-black._1-line-text-ellipsis"));
        const projectName = (await nameSpan.getText()).trim();
        console.log(`🗑️ Deleting: ${projectName}`);

        const cardId = await currentCard.getId();

        const threeDotIcon = await currentCard.findElement(By.xpath(".//div[contains(@class, 'three-dot-icon')]"));
        await this.driver.wait(until.elementIsVisible(threeDotIcon), 5000);
        await this.driver.sleep(300);
        await threeDotIcon.click();

        const dropdownOptions = await this.driver.findElements(By.css("div.dropdown-item.col.pointer span.ml-2"));
        let deleteFound = false;

        for (const option of dropdownOptions) {
          const text = await option.getText();
          if (text.trim().toUpperCase() === 'DELETE') {
            await option.click();
            deleteFound = true;
            break;
          }
        }

        if (!deleteFound) {
          throw new Error(`"Delete" option not found for project "${projectName}"`);
        }

        await this.driver.wait(until.elementLocated(yesButton), 10000);
        await this.driver.findElement(yesButton).click();

        await this.driver.wait(async () => {
          const stillPresentCards = await this.driver.findElements(projectCardSelector);
          const remainingIds = await Promise.all(stillPresentCards.map(card => card.getId()));
          return !remainingIds.includes(cardId);
        }, 10000, `❌ Project "${projectName}" was not deleted in time.`);

        console.log(`✅ Deleted: ${projectName}`);
      } catch (err) {
        console.error(`❌ Failed to delete project:`, err.message);
      }
    }
  }


    async deleteAllProjectsInCampaign() {
    const projectCardSelector = By.xpath("//div[contains(@class, 'project-item') and contains(@class, 'pointer')]");
    const yesButton = By.xpath("//button[contains(@class, 'btn-confirm') and contains(text(), 'Yes')]");

    let firstRun = true;

    while (true) {
      if (firstRun) {
        await this.driver.wait(until.elementsLocated(projectCardSelector), 10000);
        firstRun = false;
      }

      const projectCards = await this.driver.findElements(projectCardSelector);
      if (projectCards.length === 0) {
        console.log("✅ All projects have been deleted.");
        break;
      }

      const currentCard = projectCards[0];

      try {
        await this.driver.executeScript("arguments[0].scrollIntoView(true);", currentCard);
        await this.driver.sleep(500);

        const nameSpan = await currentCard.findElement(By.xpath(".//label[contains(@class, 'project-info-title')]"));
        const projectName = (await nameSpan.getText()).trim();
        console.log(`🗑️ Deleting: ${projectName}`);

        const cardId = await currentCard.getId();

        const threeDotIcon = await currentCard.findElement(By.xpath(".//div[contains(@class, 'three-dot-icon')]"));
        await this.driver.wait(until.elementIsVisible(threeDotIcon), 5000);
        await this.driver.sleep(300);
        await threeDotIcon.click();

        const dropdownOptions = await this.driver.findElements(
          By.xpath("//div[contains(@class,'col') and contains(@class,'pointer')]//span")
        );


        let deleteFound = false;

        for (const option of dropdownOptions) {
          const text = await option.getText();
          if (text.trim().toUpperCase() === 'DELETE') {
            await option.click();
            deleteFound = true;
            break;
          }
        }

        if (!deleteFound) {
          throw new Error(`"Delete" option not found for project "${projectName}"`);
        }

        await this.driver.wait(until.elementLocated(yesButton), 10000);
        await this.driver.findElement(yesButton).click();

        await this.driver.wait(async () => {
          const stillPresentCards = await this.driver.findElements(projectCardSelector);
          const remainingIds = await Promise.all(stillPresentCards.map(card => card.getId()));
          return !remainingIds.includes(cardId);
        }, 10000, `❌ Project "${projectName}" was not deleted in time.`);

        console.log(`✅ Deleted: ${projectName}`);
      } catch (err) {
        console.error(`❌ Failed to delete project:`, err.message);
      }
    }
  }
}

module.exports = ProjectCreationPage;
