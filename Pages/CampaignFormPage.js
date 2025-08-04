const { By, until } = require('selenium-webdriver');
const { uploadRandomImageFromFolder } = require('../utils/uploadUtils');
const path = require('path');

class CampaignFormPage {
  constructor(driver) {
    this.driver = driver;
  }

  async uploadRandomCampaignLogo() {
    const folder = path.resolve(__dirname, '../supportedTestFiles/logoOrPictures');
    const selector = By.css('input[type="file"].input-file'); // campaign logo input

    // Step 1: Upload random image using shared utility
    await uploadRandomImageFromFolder(this.driver, folder, selector);

    // Step 2: Click Save in popup
    const saveButtonSelector = By.css('button.btn.btn-lg.btn-danger');

    try {
      const saveButton = await this.driver.wait(
        until.elementLocated(saveButtonSelector),
        10000,
        'Save button in popup not found after uploading campaign logo'
      );
      await this.driver.wait(until.elementIsVisible(saveButton), 5000);
      await this.driver.wait(until.elementIsEnabled(saveButton), 5000);

      await saveButton.click();
      // console.log('✅ Campaign logo uploaded and saved.');
    } catch (err) {
      console.warn('⚠️ Save button after campaign logo upload not found or not clickable:', err.message);
    }
  }

  async fillCampaignName() {
    const input = await this.driver.findElement(By.css(
    'div.col-12.col-md-6.col-lg-9.pr-0.w-100.mt-1 > div:nth-child(1) > div:nth-child(1) > input'
    ));
    await input.sendKeys(`Test Campaign`);
  }

  async fillMultipleCampaignName(name) {
  const input = await this.driver.findElement(By.css(
    'div.col-12.col-md-6.col-lg-9.pr-0.w-100.mt-1 > div:nth-child(1) > div:nth-child(1) > input'
  ));
  await input.clear();
  await input.sendKeys(name);
}


  async fillProductName() {
    const input = await this.driver.findElement(By.css(
      'div.col-12.col-md-6.col-lg-9.pr-0.w-100.mt-1 > div:nth-child(1) > div:nth-child(2) > input'
    ));
    await input.sendKeys(`Product Name`);
  }

  async chooseProductCampaign() {
    const element = await this.driver.findElement(By.css(
      'div.project-type-section.mt-3 span'
    ));
    await this.driver.executeScript("arguments[0].scrollIntoView()", element);
    await element.click();
  }

  async selectProductLaunchType() {
    const dropdown = await this.driver.findElement(By.css(
      'div.row.w-100.mt-3 > div > div.col-4.mw-100 .dropdown-toggle'
    ));
    await dropdown.click();

    // Select first option
    const option = await this.driver.findElement(By.css('.dropdown-menu.show div'));
    await option.click();
  }

  async selectComplexity() {
    const dropdown = await this.driver.findElement(By.css(
      'div.row.w-100.mt-3 > div:nth-child(3) .dropdown-toggle'
    ));
    await dropdown.click();

    const option = await this.driver.findElement(By.css('.dropdown-menu.show div'));
    await option.click();
  }


  async selectComplexityByOption(optionText) {
    const dropdown = await this.driver.findElement(
      By.xpath("//span[text()='Select complexity']/ancestor::div[contains(@class,'dropdown-toggle')]")
    );
    await dropdown.click();
  
    // Wait for dropdown options to load, then pick the one matching the given text
    const option = await this.driver.wait(
      until.elementLocated(By.xpath(`//div[contains(@class,'dropdown-menu')]//span[text()='${optionText}']`)),
      5000,
      'Complexity option not found'
    );
    await this.driver.executeScript("arguments[0].scrollIntoView()", option);
    await option.click();
  }

  

  async selectCampaignType() {
    let dropdown;
    try {
      // Try the regular campaign type dropdown first
      dropdown = await this.driver.findElement(By.css('div.row.w-100.mt-3 > div:nth-child(5) .dropdown-toggle'));
    } catch (e) {
      console.log('⚠️ Regular Campaign Type dropdown not found, trying alternative layout...');
  
      // Try the alternate layout for “No Product Launch Only Campaign”
      const alternatives = await this.driver.findElements(By.css('div.row.w-100.mt-3 > div:nth-child(3) .dropdown-toggle'));
      if (alternatives.length === 0) {
        console.log('❌ No Campaign Type dropdown found at all. Skipping selection...');
        return;
      }
      dropdown = alternatives[0];
    }
  
    // console.log('-> Campaign Type dropdown found. Proceeding with selection...');
    await dropdown.click();

    
    const desiredOption = By.xpath("//span[contains(text(), 'Standard')]");

    await this.driver.wait(until.elementLocated(desiredOption), 5000);
    const option = await this.driver.findElement(desiredOption);
    await option.click();
  }


  async selectCampaignTypeByText(text) {
  let dropdown;
  try {
    dropdown = await this.driver.findElement(By.css('div.row.w-100.mt-3 > div:nth-child(5) .dropdown-toggle'));
  } catch {
    const alternatives = await this.driver.findElements(By.css('div.row.w-100.mt-3 > div:nth-child(3) .dropdown-toggle'));
    if (alternatives.length === 0) {
      throw new Error('No Campaign Type dropdown found.');
    }
    dropdown = alternatives[0];
  }

  await dropdown.click();
  const option = await this.driver.wait(
    until.elementLocated(By.xpath(`//div[contains(@class, 'dropdown-menu')]//span[contains(text(), "${text}")]`)),
    5000
  );
  await this.driver.executeScript("arguments[0].scrollIntoView()", option);
  await option.click();
}

  

  async markPOSMYes() {
    const radio = await this.driver.findElement(By.css(
      'div.row.w-100.mt-4.align-items-center input:nth-child(1)'
    ));
    await radio.click();
  }

  async selectProductTypeRadio() {
    const radio = await this.driver.findElement(By.css(
      'div.col.\\37.mw-100 > div > input:nth-child(1)'
    ));
    await radio.click();
  }


  async markPOSMNo() {
    const noRadio = await this.driver.findElement(By.css(
      'div.row.w-100.mt-4.align-items-center input:nth-child(3)'
    ));
    await noRadio.click();
  }
  
  async selectProductTypeRadioDMI() {
    const dmiRadio = await this.driver.findElement(By.css(
      'div.col.\\37.mw-100 > div > input:nth-child(1)'
    ));
    await dmiRadio.click();
  }
  
  async selectProductTypeRadioLocal() {
    const localRadio = await this.driver.findElement(By.css(
      'div.col.\\37.mw-100 > div > input:nth-child(3)'
    ));
    await localRadio.click();
  }
  

  

  async selectExpectedMADDate(maxRetries = 3) {
    const calendarIconSelector = By.css(
      'div.row.mt-3 > div > div.col-3.pl-0 > div > div > img'
    );
    const todayDateSelector = By.css('.today, .ngb-dp-today');
  
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const calendarIcon = await this.driver.wait(
          until.elementLocated(calendarIconSelector),
          5000
        );
        await this.driver.executeScript("arguments[0].scrollIntoView()", calendarIcon);

        await this.driver.wait(until.elementIsVisible(calendarIcon), 3000);
        await this.driver.wait(until.elementIsEnabled(calendarIcon), 3000);

        await calendarIcon.click();
  
        const today = await this.driver.wait(
          until.elementLocated(todayDateSelector),
          5000
        );
  
        await this.driver.wait(until.elementIsVisible(today), 3000);
        await today.click();
  
        // console.log(`MAD date selected successfully on attempt ${attempt}`);
        return;
      } catch (error) {
        console.warn(`Attempt ${attempt} to select MAD date failed: ${error.message}`);
        if (attempt === maxRetries) {
          throw new Error(`Failed to select MAD date after ${maxRetries} attempts`);
        }
        await this.driver.sleep(1000); // small delay before retry
      }
    }
  }
  

  async markThreeStarProjectYes() {
    const radio = await this.driver.findElement(By.css(
      'div.row.mt-3 > div > div:nth-child(4) > div > input:nth-child(1)'
    ));
    await radio.click();
  }

  async markThreeStarProjectNo() {
    const radio = await this.driver.findElement(By.css(
      'div.row.mt-3 > div > div:nth-child(4) > div > input:nth-child(3)'
    ));
    await radio.click();
  }



async clickNextButton(retries = 3, delay = 1500) {
  const nextButtonSelector = By.css('div.my-3.project-type-section-btn > div > button');
  const toastSelector = By.css('#toast-container');
  const timelineStepsUlSelector = By.css('ul.list-inline.steps');

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const nextButton = await this.driver.wait(
        until.elementLocated(nextButtonSelector),
        5000,
        '❌ Next button not found.'
      );

      await this.driver.wait(until.elementIsVisible(nextButton), 5000);
      await this.driver.wait(until.elementIsEnabled(nextButton), 5000);
      await this.driver.executeScript('arguments[0].scrollIntoView({ block: "center" })', nextButton);
      await this.driver.sleep(300);
      await nextButton.click();

      // Wait a bit for toast or navigation
      await this.driver.sleep(1500);

      // If toast appears, retry click
      const toastElements = await this.driver.findElements(toastSelector);
      if (toastElements.length > 0 && await toastElements[0].isDisplayed()) {
        console.warn(`⚠️ Toast appeared. Form not filled. Retrying click on Next (Attempt ${attempt})`);
        await this.driver.sleep(2000); // Let autofill/UI stabilize
        await nextButton.click();
        await this.driver.sleep(1500); // Wait again for transition
      }

      // ✅ Check for UL element that confirms navigation
      const ulElements = await this.driver.findElements(timelineStepsUlSelector);
      if (ulElements.length > 0 && await ulElements[0].isDisplayed()) {
        return; // ✅ Navigation successful
      }

      console.warn(`⚠️ Attempt ${attempt}: Page not navigated. Retrying...`);

    } catch (error) {
      console.warn(`⚠️ Attempt ${attempt}: Error: ${error.message}`);
    }

    if (attempt < retries) {
      await this.driver.sleep(delay * attempt);
    } else {
      throw new Error(`❌ Failed to navigate after ${retries} attempts.`);
    }
  }
}





  async isCampaignNameHeadingVisible() {
    const heading = await this.driver.wait(until.elementLocated(By.css(
      'mtm-timeline-index > div > h4'
    )), 5000);
    return await heading.isDisplayed();
  }

  async selectProductLaunchTypeByText(optionText) {
    const dropdownToggle = await this.driver.findElement(
      By.css('div.project-type-section .dropdown-toggle')
    );
    await dropdownToggle.click();
  
    const optionXPath = `//div[contains(@class, 'dropdown-menu')]//span[contains(text(), '${optionText}')]`;
    const optionElement = await this.driver.wait(until.elementLocated(By.xpath(optionXPath)), 5000);
    await this.driver.executeScript("arguments[0].scrollIntoView()", optionElement);
    await optionElement.click();
  }






  //Hallmark

  async chooseHallmarkCampaign() {
    const element = await this.driver.findElement(By.css(
      // 'div.project-type-section.mt-3 span'
        'div.col.p-0.hallmark-image-section'
    ));
    await this.driver.executeScript("arguments[0].scrollIntoView()", element);
    await element.click();
  }


  async selectHallmarkType(hallmarkType) {
    const el = await this.driver.findElement(By.css(`input[value="${hallmarkType}"]`));
    await el.click();
  }
  
  async selectCollectorType(optionText, hallmarkType) {
    if (hallmarkType === 'China Specific Hallmarks') {
      const el = await this.driver.findElement(
        By.css(`input[formcontrolname="Collector"][value="${optionText}"]`)
      );
      await el.click();
    } else {
      if (optionText === 'No') {
        const el = await this.driver.findElement(
          By.css('input[formcontrolname="Collector"][value="No"]')
        );
        await el.click();
      } else if (optionText === 'Yes, Include for China') {
        const el = await this.driver.findElement(
          By.css('input[formcontrolname="Include for China"][value="Yes"]')
        );
        await el.click();
      } else if (optionText === 'Yes, but NOT for China') {
        const el = await this.driver.findElement(
          By.css('input[formcontrolname="Include for China"][value="No"]')
        );
        await el.click();
      } else {
        throw new Error(`❌ Unknown Collector option: ${optionText}`);
      }
    }
  
  }
  
  
  
  
  
  async selectSetOption(option) {
    if (!option) {
      // console.log('⚠️ Set option is null — skipping selection');
      return;
    }
  
    try {
      if (option === 'No') {
        const input = await this.driver.findElement(By.css('input[formcontrolname="Set"][value="No"]'));
        await input.click();
      } else {
        const yesRadio = await this.driver.findElement(By.css('input[formcontrolname="Set Type"][value="Yes"]'));
        await yesRadio.click();
  
        const label = option.includes('DMI') ? 'DMI Produced' : 'locally produced';
        const labelElement = await this.driver.findElement(By.xpath(`//label[contains(text(), '${label}')]`));
        await labelElement.click();
      }
  
      // console.log(` Set option handled: ${option}`);
    } catch (error) {
      console.error(`❌ Failed to handle Set option: ${option}`, error);
      throw error;
    }
  }
  
  
  async selectPOSMOption(option) {
    const driver = this.driver;
  
    if (option === 'No') {
      const noOption = await driver.findElement(By.css('input[formcontrolname="POSM"][value="No"]'));
      await noOption.click();
    } else {
      // Try new POSM format used in China Specific Hallmarks
      const possibleDirectPOSMYes = await driver.findElements(By.css('input[formcontrolname="POSM"][value="Yes"]'));
      
      if (possibleDirectPOSMYes.length > 0) {
        // China Specific Hallmarks - no subtype
        await possibleDirectPOSMYes[0].click();
        
      } else {
        // Regular logic - POSM Type + Label
        const posmTypeYes = await driver.findElement(By.css('input[formcontrolname="POSM Type"][value="Yes"]'));
        await posmTypeYes.click();
  
        const label = option.includes('DMI') ? 'DMI Produced' : 'locally produced';
        const labelEl = await driver.findElement(By.xpath(`//label[contains(text(), '${label}')]`));
        await labelEl.click();
  
        // console.log(`-> Selected POSM option: Yes → ${label}`);
      }
    }
  }
  
  

 
  
  
}

module.exports = CampaignFormPage;
