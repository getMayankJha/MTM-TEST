const { By, until } = require('selenium-webdriver');
const path = require('path');
const fs = require('fs');

const testFilesDir = path.resolve(__dirname, '../supportedTestFiles/testCommentAnnotationFiles');
const supportedFiles = path.resolve(__dirname, '../supportedTestFiles/supportedFiles');

class CreativeBriefUploadPage {
  constructor(driver) {
    this.driver = driver;
  }

  async waitForPageLoad() {
    await this.driver.wait(until.elementLocated(By.css('span.sub-section-title')), 10000);
  }

  async clickCreativeBriefSection() {
    const section = await this.driver.findElement(By.css('span.sub-section-title'));
    await this.driver.wait(until.elementIsVisible(section), 5000);
    await section.click();
  }

  async clickAddFolder() {
    const span = await this.driver.wait(
      until.elementLocated(By.xpath("//span[contains(translate(text(), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'add folder')]")),
      10000
    );
    
    const addFolderButton = await span.findElement(By.xpath("ancestor::button"));
    await this.driver.wait(until.elementIsVisible(addFolderButton), 5000);
    await addFolderButton.click();
    
  }
  

  async fillFolderNameAndSave() {
    // Wait until modal with topic-rename-component is visible
    const modal = await this.driver.wait(
      until.elementLocated(By.css('topic-rename-component')),
      10000
    );
  
    await this.driver.wait(until.elementIsVisible(modal), 5000);
  
    // Then find the input field inside the modal
    const input = await modal.findElement(By.css('input[formcontrolname="title"]'));
  
    await this.driver.wait(until.elementIsVisible(input), 5000);
    await this.driver.wait(until.elementIsEnabled(input), 5000);
    await input.clear();
  
    const folderName = `Folder`;
    await input.sendKeys(folderName);
  
    // Wait for the save button and click
    const saveBtn = await modal.findElement(By.css('button.apply-btn'));
    await this.driver.wait(until.elementIsVisible(saveBtn), 5000);
    await saveBtn.click();
  
    // Wait for toast
    await this.driver.wait(until.elementLocated(By.css('#toast-container')), 10000);
  
    return folderName;
  }
  

  async clickAddSubfolder() {
    // Wait for DOM to stabilize after folder creation
    await this.driver.sleep(1000); // helps if the DOM re-renders
  
    // Locate the button fresh (do NOT reuse a previously found reference)
    const addSubfolderBtn = await this.driver.wait(
      until.elementLocated(By.xpath("//button[.//span[contains(text(),'Add Subfolder')]]")),
      10000
    );
  
    // Make sure it’s visible and clickable
    await this.driver.wait(until.elementIsVisible(addSubfolderBtn), 5000);
    await this.driver.wait(until.elementIsEnabled(addSubfolderBtn), 5000);
  
    await addSubfolderBtn.click();
  }
  

  async fillSubfolderName() {
    // Wait for subfolder modal header to confirm modal is loaded
    const modalHeader = await this.driver.wait(
      until.elementLocated(By.css('subsection-option-edit .modal-header div')),
      10000
    );
    await this.driver.wait(until.elementIsVisible(modalHeader), 5000);
  
    // Enter subfolder name
    const input = await this.driver.wait(
      until.elementLocated(By.css('input#title')),
      10000
    );
    await this.driver.wait(until.elementIsVisible(input), 5000);
    await this.driver.wait(until.elementIsEnabled(input), 5000);
    await input.clear();
  
    const subfolderName = `Subfolder`;
    await input.sendKeys(subfolderName);
    return subfolderName;
  }
  

  async uploadFilesToSubfolder() {
    if (!fs.existsSync(testFilesDir)) {
      throw new Error(`Test files directory not found: ${testFilesDir}`);
    }

    const files = fs.readdirSync(testFilesDir);
    if (files.length === 0) {
      throw new Error(`No files found in: ${testFilesDir}`);
    }

    for (const file of files) {
      const filePath = path.join(testFilesDir, file);
      console.log(`Uploading file: ${filePath}`);

      // Just ensure it exists (no visibility check!)
      const fileInput = await this.driver.wait(
        until.elementLocated(By.css('.ngx-file-drop__file-input')),
        10000
      );

      // ✅ No need to check for .isDisplayed() or visibility
      await fileInput.sendKeys(filePath);

      // Optional wait for UI response
      await this.driver.sleep(1000);
    }

    const saveBtn = await this.driver.wait(
      until.elementLocated(By.xpath("//button[contains(text(), 'Save')]")),
      10000
    );

    await this.driver.wait(until.elementIsVisible(saveBtn), 5000);
    await this.driver.wait(until.elementIsEnabled(saveBtn), 5000);
    await saveBtn.click();

    await this.driver.wait(until.elementLocated(By.css('#toast-container')), 10000);
  }
  
}

module.exports = CreativeBriefUploadPage;
