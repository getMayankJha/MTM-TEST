const fs = require('fs');
const path = require('path');

async function uploadRandomImageFromFolder(driver, folderPath, selector) {
  const files = fs.readdirSync(folderPath).filter(file =>
    /\.(jpe?g|png|gif|bmp|webp)$/i.test(file)
  );

  if (files.length === 0) {
    throw new Error(`No image files found in folder: ${folderPath}`);
  }

  const randomFile = files[Math.floor(Math.random() * files.length)];
  const filePath = path.resolve(folderPath, randomFile);

  const fileInput = await driver.findElement(selector);
  await fileInput.sendKeys(filePath);
}

module.exports = { uploadRandomImageFromFolder };
