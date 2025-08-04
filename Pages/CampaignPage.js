const { By, until } = require('selenium-webdriver');
const fs = require('fs');
const path = require('path');

class CampaignPage {
  constructor(driver) {
    this.driver = driver;
    this.maxRetries = 3;
  }

  async clickNewButton(retries = 3, timeout = 5000) {
    const newButtonSelector = 'mtm-campaign-drive div.project-nav-tabs .tab-item button';
    const formHeadingSelector = 'mtm-timeline-index h4';

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const newBtn = await this.driver.wait(
          until.elementLocated(By.css(newButtonSelector)),
          timeout
        );

        await this.driver.wait(until.elementIsVisible(newBtn), timeout);
        await this.driver.wait(until.elementIsEnabled(newBtn), timeout);
        await newBtn.click();

        // console.log(`Clicked New button successfully on attempt ${attempt}.`); 
        // Wait for the form heading to appear as confirmation
        await this.driver.wait(
          until.elementLocated(By.css(formHeadingSelector)),
          timeout
        );
        return; // Success
      } catch (err) {
        if (attempt === retries) {
          throw new Error('Failed to click New button after multiple attempts');
        }
        await this.driver.sleep(timeout); // fallback before retry
      }
    }
  }

  async isCreateFormVisible() {
    const formHeadingSelector = 'mtm-timeline-index h4';
    const elements = await this.driver.findElements(By.css(formHeadingSelector));
    return elements.length > 0;
  }


    async waitAndClickRecapButton() {
    const recapButtonXPath = By.xpath('//mtm-recap//button[contains(text(), "Go to Drive Campaign")]');

    await this.driver.wait(async () => {
      const readyState = await this.driver.executeScript('return document.readyState');
      return readyState === 'complete';
    }, 10000);

    const recapButton = await this.driver.wait(async () => {
      try {
        const element = await this.driver.findElement(recapButtonXPath);
        return (await element.isDisplayed() && await element.isEnabled()) ? element : false;
      } catch {
        return false;
      }
    }, 15000, 'Recap button not visible or interactable in time');

    await this.driver.executeScript('arguments[0].scrollIntoView({ block: "center" });', recapButton);
    await this.driver.wait(until.elementIsVisible(recapButton), 5000);
    await this.driver.wait(until.elementIsEnabled(recapButton), 5000);
    await recapButton.click();
  }

  async waitForRedirect() {
    const targetUrlPart = 'workspaces/campaigndrive/dashboard';

    await this.driver.wait(
      async () => {
        const currentUrl = await this.driver.getCurrentUrl();
        return currentUrl.includes(targetUrlPart);
      },
      15000,
      'Did not redirect to expected dashboard URL in time'
    );
    return await this.driver.getCurrentUrl();
  }

  async clickRecapAndWaitForNewPage() {
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        await this.waitAndClickRecapButton();
        const url = await this.waitForRedirect();
        return url;
      } catch (err) {
        if (attempt === this.maxRetries) {
          throw new Error(`Failed after ${this.maxRetries} attempts: ${err.message}`);
        }
        await this.driver.sleep(1000);
      }
    }
  }


  async clickCampaignCardByName(campaignName, timeout = 10000) {
  const cardXPath = `//div[contains(@class, 'pointer') and contains(@class, 'workspace')]`;

  for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
    try {
      const cardElement = await this.driver.wait(
        until.elementLocated(By.xpath(cardXPath)),
        timeout
      );
      await this.driver.sleep(1000); // Ensure the card is fully rendered
      await this.driver.wait(until.elementIsVisible(cardElement), timeout);
      await this.driver.wait(until.elementIsEnabled(cardElement), timeout);
      await this.driver.executeScript('arguments[0].scrollIntoView({block: "center"});', cardElement);
      await cardElement.click();

      console.log(`✅ Clicked on campaign card "${campaignName}" on attempt ${attempt}`);
      return;
    } catch (err) {
      console.warn(`⚠️ Attempt ${attempt} to click campaign card "${campaignName}" failed: ${err.message}`);
      if (attempt === this.maxRetries) {
        throw new Error(`❌ Failed to click campaign card "${campaignName}" after ${this.maxRetries} attempts.`);
      }
      await this.driver.sleep(1000);
    }
  }
}


  async deleteCampaignFromCardByName(campaignName, timeout = 10000) {
    const cardXPath = `//div[contains(@class, 'pointer') and contains(@class, 'workspace')]`;
    const wheelButtonXPath = `.//button[contains(@class, 'edit-button')]`;
    const dropdownDeleteOptionXPath = `//div[contains(@class, 'dropdown-menu') and contains(@class, 'show')]//span[normalize-space(.)='DELETE']/parent::div[contains(@class, 'pointer')]`;
    const confirmationModalTitleXPath = `//h4[contains(text(), 'Confirmation')]`;
    const confirmButtonXPath = `//button[contains(@class, 'btn-confirm') and contains(text(), 'Confirm')]`;

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        // Step 1: Locate and click the campaign card (scroll into view for stability)
        const card = await this.driver.wait(until.elementLocated(By.xpath(cardXPath)), timeout);
        await this.driver.executeScript('arguments[0].scrollIntoView({ block: "center" });', card);
        
        // Step 2: Click the wheel (settings) button inside the card
        const wheelButton = await card.findElement(By.xpath(wheelButtonXPath));
        await this.driver.wait(until.elementIsVisible(wheelButton), timeout);
        await this.driver.wait(until.elementIsEnabled(wheelButton), timeout);
        await wheelButton.click();

        // Step 3: Wait for dropdown and click DELETE
        const deleteOption = await this.driver.wait(until.elementLocated(By.xpath(dropdownDeleteOptionXPath)), timeout);
        await this.driver.wait(until.elementIsVisible(deleteOption), timeout);
        await deleteOption.click();

        // Step 4: Wait for confirmation modal
        await this.driver.wait(until.elementLocated(By.xpath(confirmationModalTitleXPath)), timeout);

        // Step 5: Click Confirm
        const confirmButton = await this.driver.wait(until.elementLocated(By.xpath(confirmButtonXPath)), timeout);
        await this.driver.wait(until.elementIsVisible(confirmButton), timeout);
        await this.driver.wait(until.elementIsEnabled(confirmButton), timeout);
        await confirmButton.click();

        console.log(`🗑️ Successfully deleted campaign "${campaignName}" on attempt ${attempt}`);
        return;
      } catch (err) {
        console.warn(`❌ Attempt ${attempt} to delete campaign "${campaignName}" failed: ${err.message}`);
        if (attempt === this.maxRetries) {
          throw new Error(`🚫 Failed to delete campaign "${campaignName}" after ${this.maxRetries} attempts.`);
        }
        await this.driver.sleep(1000); // brief pause before retry
      }
    }
  }







async extractAllMilestonesFromTimelineCard() {
  const milestoneSelector = By.css('.milestone-item');

  await this.driver.wait(until.elementsLocated(milestoneSelector), 20000);
  await this.driver.sleep(1000);

  const milestoneElements = await this.driver.findElements(milestoneSelector);
  const milestones = [];

  for (const el of milestoneElements) {
    try {
      const subItems = await el.findElements(By.css('.milestone-sub-item'));

      if (subItems.length > 0) {
        // 🧩 Complex milestone with multiple sub-items
        let milestoneName = 'UNKNOWN';
        try {
          const nameSpan = await el.findElement(By.css('.c-mtm-full-black'));
          milestoneName = await nameSpan.getText();
        } catch (_) {
          console.warn('⚠️ No milestone name found for complex item');
        }

        for (const sub of subItems) {
          try {
            const code = await sub.findElement(By.css('span.f-10')).getText();
            const date = await sub.findElement(By.css('span.f-8')).getText();
            let complexity = null;
            try {
              complexity = await sub.findElement(By.css('.milestone-label span')).getText();
            } catch (_) {
              // Complexity not present
            }

            const milestoneData = {
              milestoneCode: code,
              milestoneDate: date,
              milestoneName,
              complexity
            };

            console.log(`🔗 Complex milestone:`, milestoneData);
            milestones.push(milestoneData);
          } catch (err) {
            console.warn('⚠️ Skipped sub-item due to error:', err.message);
          }
        }
      } else {
        // ✅ Regular milestone
        const madTexts = await el.findElements(By.css('.timeline-mad-div-text'));
        const milestoneCode = await madTexts[0].getText();
        const milestoneDate = await madTexts[1].getText();

        const nameEl = await el.findElement(By.css('.timeline-name-div-text'));
        const milestoneName = await nameEl.getText();

        const milestoneData = {
          milestoneCode,
          milestoneDate,
          milestoneName
        };

        console.log(`📅 Extracted regular milestone:`, milestoneData);
        milestones.push(milestoneData);
      }
    } catch (err) {
      console.warn('⚠️ Skipped a milestone block due to error:', err.message);
    }
  }

  console.log(`📊 Total extracted milestones: ${milestones.length}`);
  return milestones;
}






async compareMilestonesWithExpected(scenario, actualMilestones) {
  const jsonPath = path.resolve(__dirname, '../utils/milestones.json');
  const fileContent = fs.readFileSync(jsonPath, 'utf-8');
  const allScenarios = JSON.parse(fileContent); // Assuming it's an array now

  // Normalize both keys and values for safe matching
  const normalize = str => (str || '').toString().trim().toLowerCase();

  // 🔁 Normalize POSM field inside the function
  let normalizedPOSM = scenario.posm;
  if (normalizedPOSM === 'Yes-DMI') normalizedPOSM = 'Yes:DMI Produced';
  else if (normalizedPOSM === 'Yes-Local') normalizedPOSM = 'Yes:Locally Produced';
  else if (normalizedPOSM === 'No') normalizedPOSM = 'No';

  const scenarioKey = `${normalize(scenario.productLaunchType)}|${normalize(scenario.complexity)}|${normalize(scenario.campaignType)}|${normalize(normalizedPOSM)}`;

  const expectedScenario = allScenarios.find(item => {
    const itemKey = `${normalize(item.productLaunchType)}|${normalize(item.complexity)}|${normalize(item.campaignType)}|${normalize(item.posm)}`;
    return itemKey === scenarioKey;
  });

  if (!expectedScenario) {
    const availableScenarios = allScenarios.map(item => ({
      productLaunchType: item.productLaunchType,
      complexity: item.complexity,
      campaignType: item.campaignType,
      posm: item.posm
    }));
    console.error(`❌ No matching scenario found for: ${JSON.stringify(scenario, null, 2)}`);
    console.log('📋 Available scenarios in milestones.json:', availableScenarios);
    throw new Error(`❌ No matching scenario in milestones.json`);
  }

  const expectedMilestones = expectedScenario.milestones;

  if (expectedMilestones.length !== actualMilestones.length) {
    throw new Error(`❌ Milestone count mismatch. Expected ${expectedMilestones.length}, but got ${actualMilestones.length}`);
  }

  for (let i = 0; i < expectedMilestones.length; i++) {
    const expected = expectedMilestones[i];
    const actual = actualMilestones[i];

    if (
      normalize(expected.mad) !== normalize(actual.milestoneCode) ||
      normalize(expected.milestone) !== normalize(actual.milestoneName) ||
      (expected.complexity && normalize(expected.complexity) !== normalize(actual.complexity || ''))
    ) {
      throw new Error(`❌ Milestone mismatch at index ${i}:
      Expected: ${JSON.stringify(expected)}
      Actual:   ${JSON.stringify(actual)}`);
    }
  }

  console.log('✅ Milestone comparison passed successfully.');
}








}

module.exports = CampaignPage;
