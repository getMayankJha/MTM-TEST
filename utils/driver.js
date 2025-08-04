const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
require('chromedriver');  // ensures the driver binary is in PATH

async function createDriver() {
  const service = new chrome.ServiceBuilder();  // no path needed
  const options = new chrome.Options();
  options.addArguments('--start-maximized');

  return new Builder()
    .forBrowser('chrome')
    .setChromeService(service)
    .setChromeOptions(options)
    .build();
}

module.exports = createDriver;
