const { By, until } = require('selenium-webdriver');
const assert = require('assert');
const config = require('../config'); // Adjust the path as necessary

class LoginPage {
  constructor(driver) {
    this.driver = driver;

    // Selectors for login fields
    this.emailField = By.id('email-tb');
    this.passwordField = By.id('password-tb');
    this.signinButton = By.id('signin-btn');
    this.emailErrorMessage = By.xpath('//input[@id="email-tb"]/following-sibling::span[contains(@class, "text-danger")]');
    this.passwordErrorMessage = By.xpath('//input[@id="password-tb"]/ancestor::div[contains(@class, "password-wrapper")]/following-sibling::span[contains(@class, "text-danger")]');


    // URL of the login page
    this.targetUrl = `${config.baseUrl}`;
  }

  // Navigate to login page
  async open() {
    await this.driver.get(this.targetUrl);

    // Wait for the email field to load before proceeding
    await this.driver.wait(until.elementLocated(this.emailField), 10000);
  }

  // Fill in login credentials and click the sign in button
  async login(email, password) {
    const emailInput = await this.driver.findElement(this.emailField);
    await emailInput.clear(); // Clear any pre-filled value
    await emailInput.sendKeys(email);

    const passworkdInput = await this.driver.findElement(this.passwordField)
    await passworkdInput.clear(); // Clear any pre-filled value
    await passworkdInput.sendKeys(password);
    await this.driver.findElement(this.signinButton).click();
  }

  // Check if login redirected to workspace page
  async isLoginSuccessful() {
    await this.driver.wait(until.urlIs(`${config.baseUrl}workspaces`), 40000);
    const url = await this.driver.getCurrentUrl();
    return url === `${config.baseUrl}workspaces`;
    
  }


  async enterWrongEmailAndPassword(email, password) {
    const emailInput = await this.driver.findElement(this.emailField);
    await emailInput.clear(); // Clear any pre-filled value
    await emailInput.sendKeys(email);
    
    const passworkdInput = await this.driver.findElement(this.passwordField)
    await passworkdInput.clear(); // Clear any pre-filled value
    await passworkdInput.sendKeys(password);
    await this.driver.findElement(this.signinButton).click();
  }

  async validateInvalidEmailError() {
    const errorElement = await this.driver.wait(
      until.elementLocated(this.emailErrorMessage),
      5000
    );
    const errorText = await errorElement.getText();
    assert.strictEqual(errorText, 'Please enter a valid email');
  }

  async validateInvalidPasswordError() {
    const errorElement = await this.driver.wait(
      until.elementLocated(this.passwordErrorMessage),
      5000
    );
    const errorText = await errorElement.getText();
    assert.strictEqual(errorText, 'Password is required');
  }
}

module.exports = LoginPage;
