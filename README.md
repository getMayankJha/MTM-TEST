# 🤖 Complete Flow - Master the Monster

Welcome to the **MTM (Master the Monster)** Automation Testing Framework!  
This project automates UI testing for the MTM web application using real browser interactions.

It covers:
- Login validation
- Workspace and project creation
- Campaign creation (including parallel execution for 290+ scenarios!)
- File uploads and comments
- And much more...

---

## 📁 What This Project Does

✅ Automatically logs into MTM  
✅ Creates/deletes workspaces & projects  
✅ Uploads files to specific sections  
✅ Adds comments & annotations to images  
✅ Creates campaigns with **all possible scenarios**  
✅ Runs tests in **parallel** and generates a **custom HTML report**

---

## 🛠️ Prerequisites

Before running this automation, make sure you have the following installed:

### 📦 [Node.js](https://nodejs.org/) (Version 18 or above)

Check if Node is installed:
```bash
node -v
```
If not, install it from https://nodejs.org

---

## 🚀 Step-by-Step Setup Guide
### 1. Clone this Repository
Open your terminal or command prompt and run:
```
git clone https://github.com/bq-mayank-54/MTM-Test.git
```
Then navigate into the folder:
```
cd MTM-Test
```
### 2. Install All Required Packages
Run this command to install all the dependencies:
```
npm install
```
It will install:

```selenium-webdriver``` – for browser automation

```mocha``` – test framework

```chai``` – assertion library

```chromedriver``` – used to open Google Chrome

---

#### ⚠ ChromeDriver Version Compatibility

If your installed Chrome version is different, **you must install the matching version of ChromeDriver** for tests to run properly. You can check your Chrome version by navigating to:
**chrome://settings/help**

To install a compatible driver:

- Option 1: Use `npm` to install a specific version:

```bash
npm install chromedriver@<your_version>
```
Option 2: Download manually from [ChromeDriver downloads](https://sites.google.com/chromium.org/driver/)

---

## Runtime Dependencies
```selenium-webdriver```: Automation library for browser testing.

```chromedriver```: WebDriver implementation for Chrome.

---

## Dev Dependencies
```mocha```: JavaScript test framework.

```chai```: BDD / TDD assertion library for Node.js.

---

# 🧪 Running the Tests
All test files are in the Tests/ folder.

#### To run all automated test cases:
```
npm test
```
This will:

- Launch Chrome browser

- Run all UI tests

- Generate a detailed HTML report

#### To open the test report after execution:
1. Go to the folder: mochawesome-report
2. Open the file: index.html
```
xdg-open mochawesome-report/index.html
```

### 📊 HTML Report (Custom) for 290 Campaign Scenario Execution (Parallel)
If you run campaign tests via the parallel runner script (```mainRunner.js```) or using ```npm test```, a custom HTML report will be automatically generated.
##### Run with Script:
```
node Scripts/mainRunner.js
```
##### Or simply:
```
npm test
```
After execution, open: ```utils/report/index.html```
```
xdg-open utils/report/index.html 
```
It categorizes:

- ✅ Passed scenarios

- ❌ Failed scenarios

- ⚠️ Not executed scenarios
with retry logic up to 3 attempts.

---

## Available Test Flows
Here are some of the automation tasks included:
| ✅ Test Case                               | 🚀 Description                                          |
| ----------------------------------------- | ------------------------------------------------------- |
| 🚫 Invalid Email Test                     | Shows error when email is invalid and password is blank |
| ❌ Empty Email + Password                  | Shows error when both fields are empty                  |
| 🔐 Valid Login Test                       | Logs in using valid credentials                         |
| 🧱 Create Workspace                       | Creates a new workspace                                 |
| 🗑️ Delete Workspace                      | Deletes the created workspace                           |
| ➕ Create Campaign                         | Opens and fills campaign creation form                  |
| 🌀 Campaign Scenario Execution (Parallel) | Runs all 290+ campaign combinations in parallel         |
| 🧠 Comment & Annotate                     | Adds comments & draws shapes on uploaded images         |
| 📂 Upload Files                           | Uploads files into Creative Brief and other sections    |
| 🧳 Standalone Project Creation            | Creates 100 standalone projects in a loop               |
| ✨ More features…                          | Just run and watch the magic!                           |

---

### 📌 File Structure Overview
```
MTM-Test/
│
├── Tests/                         # All Mocha test files
├── Pages/                         # Page Object Model files
├── utils/                         # Scenario generators & helpers
├── Scripts/                       # Runners for parallel execution
├── report/                        # Custom HTML report output
├── generateReport.js              # Script for generating final report
├── mainRunner.js                  # Main entry for parallel execution
├── worker.js                      # Worker thread runner
├── campaignScenarios.js           # Scenario definitions
├── config.js                      # Configuration (email, password, etc.)
├── README.md                      # This guide
```

---

#### 🙋‍♂️ Having Issues?
- Make sure Chrome browser is installed and version matches your ChromeDriver.

- Ensure you’ve installed all Node modules with npm install.

- If test browser doesn't open, check firewall or antivirus settings.
