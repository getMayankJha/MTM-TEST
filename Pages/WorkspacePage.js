const { By, until } = require('selenium-webdriver');
const config = require('../config'); 
const { uploadRandomImageFromFolder } = require('../utils/uploadUtils');
const path = require('path');

class WorkspacePage {
  constructor(driver) {
    this.driver = driver;
  }

  async navigateToWorkspaces() {
    await this.driver.get(`${config.baseUrl}workspaces`);
  }

  async navigateToCampaignDrive() {
    await this.driver.get('https://dev2.mtm.video/workspaces/campaign-drive?wid=M2Q0NGU0MjgtOGI0MS00YjUzLThjYzEtZjM2OWFmMjk2MzU5');
  }

  async clickCreateWorkspaceButton() {
    // Wait until any toast or overlay disappears 
    await this.driver.sleep(1000); 
  
    const toast = By.css('#toast-container > div'); 
    try {
      await this.driver.wait(until.stalenessOf(await this.driver.findElement(toast)), 5000);
    } catch (err) {
      console.warn('No toast found, proceeding...');
    }
  
    // Then try clicking the button
    const createBtn = await this.driver.wait(
      until.elementLocated(By.css('button.btn-new-workspace')),
      10000
    );
    await this.driver.wait(until.elementIsVisible(createBtn), 5000);
    await this.driver.wait(until.elementIsEnabled(createBtn), 5000);
    await createBtn.click();
  }
  

  async isOnCreateWorkspacePage() {
    return this.driver.getCurrentUrl().then((url) =>
      url.includes('/workspace/new')
    );
  }

  async uploadRandomWorkspaceLogo() {
  const folder = path.resolve(__dirname, '../supportedTestFiles/logoOrPictures');
  const selector = By.css('input[type="file"].ngx-file-drop__file-input');
   
    // Step 1: Upload random image using utility
    await uploadRandomImageFromFolder(this.driver, folder, selector);

    // Step 2: Wait for and click the popup "Save" button
    const saveButtonSelector = By.css('button.btn.btn-lg.btn-danger');

    try {
      const saveButton = await this.driver.wait(
        until.elementLocated(saveButtonSelector),
        10000,
        'Save button in popup not found'
      );
      await this.driver.wait(until.elementIsVisible(saveButton), 5000);
      await this.driver.wait(until.elementIsEnabled(saveButton), 5000);

      await saveButton.click();
      // console.log('✅ Image uploaded and saved.');
    } catch (err) {
      console.warn('⚠️ Save button after image upload not found or clickable:', err.message);
    }
  }


  async enterWorkspaceName(name) {
    const nameInput = await this.driver.wait(
      until.elementLocated(By.css('input[formcontrolname="name"]')),
      10000
    );
    await nameInput.sendKeys(name);
  }

  async saveWorkspace() {
    const saveBtn = await this.driver.findElement(By.css('mtm-create-workspace button.btn.save'));

    await saveBtn.click();
  }

  async isSuccessToastVisible() {
    try {
      const toast = await this.driver.wait(
        until.elementLocated(By.css('#toast-container > div')),
        10000
      );
      await this.driver.wait(until.elementIsVisible(toast), 5000);

      // Extra: retry if not visible
    for (let i = 0; i < 2; i++) {
    if (!(await toast.isDisplayed())) {
      await this.driver.sleep(1000);
    }
  }

      const toastText = await toast.getText();
      
      return toastText.toLowerCase().includes('success');
    } catch (e) {
      
      return false;
    }
  }
  



  // Click the "Remove Workspace" button
  async clickRemoveWorkspace() {
    const removeBtnSelector = 'button.btn-remove-workspace';
    const removeBtn = await this.driver.wait(
      until.elementLocated(By.css(removeBtnSelector)),
      10000,
      'Remove Workspace button not found'
    );
    await this.driver.wait(
      until.elementIsVisible(removeBtn),
      10000,
      'Remove Workspace button not visible'
    );
    await removeBtn.click();
  }

  // Confirm deletion by clicking "Yes" on the confirmation dialog
  async confirmDeletion() {
    const confirmBtnSelector = 'button.btn-confirm';
    const confirmBtn = await this.driver.wait(
      until.elementLocated(By.css(confirmBtnSelector)),
      10000,
      'Confirmation "Yes" button not found'
    );
    await this.driver.wait(
      until.elementIsVisible(confirmBtn),
      10000,
      'Confirmation "Yes" button not visible'
    );
    await confirmBtn.click();
  }

  // Complete deletion flow: click remove + confirm
  async deleteWorkspace() {
    await this.driver.sleep(1000); // Wait for any overlays to disappear
    await this.clickRemoveWorkspace();
    await this.confirmDeletion();
  }

  // Verify redirect to workspaces page after deletion
  async isWorkspaceDeleted() {
    try {
      await this.driver.wait(
        until.urlIs(`${config.baseUrl}workspaces`),
        15000,
        'Did not redirect to /workspaces after deletion'
      );
      return true;
    } catch {
      return false;
    }
  }


  async searchWorkspaceByName(name) {
    const searchInputSelector = 'input.search-box[placeholder="Search..."]';

  
    const searchInput = await this.driver.wait(
      until.elementLocated(By.css(searchInputSelector)),
      10000
    );
    await searchInput.clear();
    await searchInput.sendKeys(name);
    await this.driver.sleep(5000); // Optional wait for debounce/search results to appear
  }
  
  async clickSearchedWorkspaceResultByName(name) {
   const resultSelector = 'mtm-workspace-dashboard .card-block.d-flex span';

    await this.driver.wait(until.elementsLocated(By.css(resultSelector)), 10000);
    const resultElements = await this.driver.findElements(By.css(resultSelector));
  
    for (let el of resultElements) {
      const text = await el.getText();
      if (text.trim() === name.trim()) {
        await el.click();
        return;
      }
    }
  
    throw new Error(`Workspace "${name}" not found in search results`);
  }
  
  
  async isOnCampaignDrivePage() {
    await this.driver.wait(
      until.urlContains('/workspaces/campaign-drive?wid='),
      10000
    );
    const currentUrl = await this.driver.getCurrentUrl();
    return currentUrl.includes('/workspaces/campaign-drive?wid=');
  }




  async deleteAllEmptyWorkspacesWithName(partialName) {
    const cardSelector = 'div.workspace';
    const titleSelector = '.workspace-name';
    const countCircleSelector = '.drive-campaign-circle';
    const gearButtonSelector = 'button.dropdown-toggle.edit-button';
    const deleteOptionSelector = 'div.pointer span.text-uppercase';
    const confirmDeleteBtnSelector = 'button.btn-confirm';
    const toastSelector = '#toast-container';

    const waitForPageReady = async () => {
      await this.driver.sleep(1000);
      await this.driver.wait(until.elementsLocated(By.css(cardSelector)), 10000);
    };

    await this.navigateToWorkspaces();
    await this.searchWorkspaceByName(partialName);
    await waitForPageReady();

    let deleted = true;
    const processed = new Set();

    while (deleted) {
      deleted = false;
      const cards = await this.driver.findElements(By.css(cardSelector));

      for (const card of cards) {
        try {
          const titleElem = await card.findElement(By.css(titleSelector));
          const workspaceTitle = (await titleElem.getText()).trim();

          if (processed.has(workspaceTitle)) continue;

          const countCircles = await card.findElements(By.css(countCircleSelector));
          if (countCircles.length < 2) continue;

          const campaignCount = parseInt(await countCircles[0].getText());
          const projectCount = parseInt(await countCircles[1].getText());

          if (campaignCount > 0 || projectCount > 0) {
            console.log(`⏩ Skipped (has data): ${workspaceTitle}`);
            processed.add(workspaceTitle);
            continue;
          }

          // Proceed with deletion
          const gearBtn = await card.findElement(By.css(gearButtonSelector));
          await gearBtn.click();
          await this.driver.sleep(200);

          const deleteOptions = await this.driver.findElements(By.css(deleteOptionSelector));
          for (const opt of deleteOptions) {
            const text = await opt.getText();
            if (text.trim().toLowerCase() === 'delete') {
              await opt.click();
              break;
            }
          }

          const confirmBtn = await this.driver.wait(
            until.elementLocated(By.css(confirmDeleteBtnSelector)),
            5000
          );
          await confirmBtn.click();
          await this.driver.sleep(3000); // allow for redirect or toast

          // Optional: check for failure
          const toasts = await this.driver.findElements(By.css(toastSelector));
          if (toasts.length > 0) {
            const toastText = await toasts[0].getText();
            if (toastText.includes('cannot be deleted')) {
              console.log(`⚠️ Not empty (toast msg): ${workspaceTitle}`);
              processed.add(workspaceTitle);
              continue;
            }
          }

          console.log(`✅ Deleted: ${workspaceTitle}`);
          processed.add(workspaceTitle);
          deleted = true;

          // Refresh workspace list after deletion
          await this.searchWorkspaceByName(partialName);
          await waitForPageReady();
          break;
        } catch (err) {
          console.warn(`⚠️ Error processing workspace: ${err.message}`);
          continue;
        }
      }
    }

    console.log('✅ Finished checking all matching workspaces.');
  }


}

module.exports = WorkspacePage;
