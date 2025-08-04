const { By, until, Key } = require('selenium-webdriver');

class CommentAnnotationPage {
  constructor(driver) {
    this.driver = driver;

    // Selectors
    this.imageListItems = By.css('ul > li > ul > li > ul > li > ul > li');
    this.commentButton = By.css('button.btn-compare.inactive');
    this.commentInputArea = By.css('.leave-comment--public .ql-editor');
    this.annotationButton = By.css('mtm-leave-comment quill-editor .ql-toolbar button');

    this.rectTool = By.css('mtm-rect-icon'); 
    this.redColor = By.css('mtm-red-circle-icon'); 
    this.annotationImageArea = By.css(
      '#assetContainer mtm-media-player mtm-image-annotation .image-outer-container'
    );

    // Shape Tools
    this.annotationShapes = {
      rect: By.css('mtm-rect-icon'),
      circle: By.css('mtm-circle-icon'),
      arrow: By.css('mtm-arrow-drawing-icon'),
      freeDraw: By.css('div.pointer.toolbar-icon mtm-highlight-icon'), 
    };

    // Colors
    this.annotationColors = {
      red: By.css('mtm-red-circle-icon'),
      blue: By.css('mtm-blue-circle-icon'),
      green: By.css('mtm-green-circle-icon'),
      yellow: By.css('mtm-yellow-circle-icon'),
    };

  }

  async clickImageInSubfolder(index = 0, retries = 3) {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const items = await this.driver.wait(until.elementsLocated(this.imageListItems), 10000);
        if (!items.length) throw new Error('No image items found');
        const target = items[index];
        await this.driver.wait(until.elementIsVisible(target), 5000);
        await target.click();
        return;
      } catch (err) {
        console.warn(`Attempt ${attempt} to click image failed. Retrying...`);
        if (attempt === retries) throw err;
        await this.driver.sleep(1000);
      }
    }
  }

  async waitForCommentButtonAndClick(retries = 3) {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const commentBtn = await this.driver.wait(until.elementLocated(this.commentButton), 10000);
        await this.driver.wait(until.elementIsVisible(commentBtn), 5000);
        await commentBtn.click();
        return;
      } catch (err) {
        console.warn(`Attempt ${attempt} to click comment button failed. Retrying...`);
        if (attempt === retries) throw err;
        await this.driver.sleep(1000);
      }
    }
  }

  async waitForCommentAreaAndEnterComment(commentText) {
    const input = await this.driver.wait(until.elementLocated(this.commentInputArea), 10000);
    await this.driver.wait(until.elementIsVisible(input), 5000);
    await input.sendKeys(commentText, Key.ENTER);
  }

  async isCommentPresent(commentText) {
    const commentContainerSelector = By.css('div.comment-list__messages.px-2');
    const commentTextSelector = By.xpath(`.//p[contains(text(), "${commentText}")]`);

    const container = await this.driver.findElement(commentContainerSelector);

    try {
      const commentElement = await container.findElement(commentTextSelector);
      return await commentElement.isDisplayed();
    } catch (error) {
      return false;
    }
  }

  // New Annotation-Related Methods

  async clickAnnotationButton() {
    const btn = await this.driver.wait(until.elementLocated(this.annotationButton), 10000);
    await this.driver.wait(until.elementIsVisible(btn), 5000);
    await btn.click();
  }


  async dismissUploadConfirmations() {
    const confirmButtonsSelector = By.css(
      'mtm-upload-popup-item .d-flex.align-items-center.buttons > button'
    );
  
    const buttons = await this.driver.wait(until.elementsLocated(confirmButtonsSelector), 10000);
  
    if (!buttons.length) {
      console.warn('No upload confirmation buttons found.');
      return;
    }
  
    for (const [i, btn] of buttons.entries()) {
      try {
        await this.driver.wait(until.elementIsVisible(btn), 5000);
        await btn.click();
        console.log(`Dismissed upload confirmation for file #${i + 1}`);
        await this.driver.sleep(500); // Small pause between clicks
      } catch (err) {
        console.error(`Failed to dismiss file #${i + 1}`, err);
      }
    }
  }

  

  async selectAnnotationToolAndColor() {
    const rect = await this.driver.wait(until.elementLocated(this.rectTool), 10000);
    await this.driver.wait(until.elementIsVisible(rect), 50000);
    await this.driver.wait(until.elementIsEnabled(rect), 50000);
    await rect.click();

    const red = await this.driver.wait(until.elementLocated(this.redColor), 5000);
    await red.click();
  }

  async selectAnnotationShapeAndColor(shape, color) {

  const shapeEl = await this.driver.wait(until.elementLocated(this.annotationShapes[shape]), 5000);
  
  try {
    await this.driver.wait(until.elementIsVisible(shapeEl), 5000);
    await shapeEl.click();

  } catch (e) {
    console.warn(`Shape "${shape}" is present but not visible. Skipping...`);
    return; // Skip shape-color combo that isn’t visible
  }

  const colorEl = await this.driver.wait(until.elementLocated(this.annotationColors[color]), 5000);
  await this.driver.wait(until.elementIsVisible(colorEl), 5000);
  await colorEl.click();
  
}


  async drawOnImage(xStart = 50, yStart = 50, xEnd = 150, yEnd = 150) {
    const imageArea = await this.driver.wait(until.elementLocated(this.annotationImageArea), 10000);
    const actions = this.driver.actions({ async: true });

  
    await actions
      .move({ origin: imageArea, x: xStart, y: yStart })
      .press()
      .move({ origin: imageArea, x: xEnd, y: yEnd })
      .release()
      .perform();
    
  }
  
}

module.exports = CommentAnnotationPage;
