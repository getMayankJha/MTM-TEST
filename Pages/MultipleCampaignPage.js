const { By, until } = require('selenium-webdriver');
const WorkspacePage = require('./WorkspacePage');

class MultipleCampaignPage {
  constructor(driver) {
    this.driver = driver;
  }

  async selectWorkspaceByPartialName(partialName) {

    await this.driver.sleep(2000); // Wait for animations/load
    const xpath = `//a[contains(@class, 'link-label') and contains(text(), '${partialName}')]`;

    const workspaceLink = await this.driver.wait(
      until.elementLocated(By.xpath(xpath)),
      10000,
      `Workspace with partial name "${partialName}" not found`
    );

    await this.driver.wait(until.elementIsVisible(workspaceLink), 5000);
    await this.driver.wait(until.elementIsEnabled(workspaceLink), 5000);
    await workspaceLink.click();

    // Wait for redirection or workspace dashboard to load
    await this.driver.sleep(2000); // or use a smarter wait
  }

  async selectProductCampaignCard() {
    const productCampaignCard = await this.driver.findElement(
      By.xpath("//div[contains(@class, 'card') and .//p[contains(text(), 'Product Campaign')]]")
    );
    await this.driver.executeScript("arguments[0].scrollIntoView()", productCampaignCard);
    await productCampaignCard.click();
  }
  
  
  async runProductCampaignTests({
  campaignFormPage,
  campaignPage,
  newWorkspaceName
}) {
  //  All scenario arrays defined cleanly at the top
  const productLaunchMapping = {
    // 'Product Launch China Normal Cosmetics': [
      // '1T/2T'
      // , 
      // '3T/4T'
      // , 
      // '3T'
      // ,
      //  '4T'
    // ],
    'Product Launch China Special Cosmetics': [
    '1T/2T'
    // , '3T', '4T'
    ],
    // 'Product Launch China Special Cosmetics with Nano': ['1T/2T', '3T', '4T'],
    // 'Product Launch not in China': ['1T/2T', '3T/4T', '3T', '4T'],
    // 'No Product Launch Only Campaign': [] // No complexity

  };

  const campaignTypeMapping = {
    default: [
      // 'Standard'
      // , 
      'New Territory'
      // , 
      // 'No dedicated campaign'
    ],
    'No Product Launch Only Campaign': ['Standard', 'New Territory', 'No dedicated campaign', 'Asset Reddit']
  };

  const threeStarOptions = ['Yes'
    // , 'No'
  ];

  //  Loop over all scenarios
  for (const launchType of Object.keys(productLaunchMapping)) {
    const complexities = productLaunchMapping[launchType].length > 0 ? productLaunchMapping[launchType] : [null];
    const campaignTypes = campaignTypeMapping[launchType] || campaignTypeMapping.default;

    for (const complexity of complexities) {
      for (const campaignType of campaignTypes) {
        const supportsPOSM = !['No dedicated campaign', 'Asset Reddit'].includes(campaignType);
        const posmOptions = supportsPOSM ? [
          'No'
          // // , 
          // 'Yes-DMI'
          // ,
          //  'Yes-Local'
        ] : ['None'];

        for (const posmOption of posmOptions) {
          for (const threeStarOption of threeStarOptions) {
            //  Log current scenario
            console.log(`\n🚀 Launch: ${launchType} | Complexity: ${complexity || 'N/A'} | Type: ${campaignType} | POSM: ${posmOption} | 3*: ${threeStarOption}`);
            const campaignName = `${launchType} | ${complexity || 'N/A'} | ${campaignType} | ${posmOption} | ${threeStarOption}`;

            

            //  Fill form
            await campaignFormPage.uploadRandomCampaignLogo();
            await campaignFormPage.fillMultipleCampaignName(campaignName);
            // await campaignFormPage.fillCampaignName();
            await campaignFormPage.fillProductName();
            await campaignFormPage.chooseProductCampaign();
            await campaignFormPage.selectProductLaunchTypeByText(launchType);

            if (complexity) {
              try {
                await campaignFormPage.selectComplexityByOption(complexity);
              } catch (error) {
                console.warn(`⚠️ Could not select complexity "${complexity}": ${error.message}`);
                continue;
              }
            }

            try {
              await campaignFormPage.selectCampaignTypeByText(campaignType);
            } catch (error) {
              console.warn(`⚠️ Could not select campaign type "${campaignType}": ${error.message}`);
              continue;
            }

            //  POSM Handling
            if (posmOption === 'No') {
              await campaignFormPage.markPOSMNo();
            } else if (posmOption === 'Yes-DMI') {
              await campaignFormPage.markPOSMYes();
              await campaignFormPage.selectProductTypeRadioDMI();
            } else if (posmOption === 'Yes-Local') {
              await campaignFormPage.markPOSMYes();
              await campaignFormPage.selectProductTypeRadioLocal();
            }

            // MAD Date
            await campaignFormPage.selectExpectedMADDate();

            //  3* Project
            if (threeStarOption === 'Yes') {
              await campaignFormPage.markThreeStarProjectYes();
            } else {
              await campaignFormPage.markThreeStarProjectNo();
            }

            await campaignFormPage.clickNextButton();

            //  Validate campaign creation
            const headingVisible = await campaignFormPage.isCampaignNameHeadingVisible();
            if (!headingVisible) {
              throw new Error(`❌ Heading not visible for ${launchType} | ${complexity} | ${campaignType}`);
            }

            console.log('✅ Campaign form submitted, waiting for recap page...')
            const actualMilestones = await campaignPage.extractAllMilestonesFromTimelineCard();
            console.log('📊 Milestones extracted successfully');



            await campaignPage.compareMilestonesWithExpected({
              productLaunchType: launchType,
              complexity: complexity || 'N/A',
              campaignType: campaignType,
              posm: posmOption,
            }, actualMilestones);

            

            const redirectedUrl = await campaignPage.clickRecapAndWaitForNewPage();
            if (!redirectedUrl.includes('dashboard')) {
              throw new Error(`❌ Dashboard not reached for ${launchType} | ${complexity} | ${campaignType}`);
            }

            //  Prepare for next campaign
            await this.selectWorkspaceByPartialName(newWorkspaceName);
            await campaignPage.clickNewButton();
            const formVisible = await campaignPage.isCreateFormVisible();
            if (!formVisible) {
              throw new Error(`❌ Form not visible after...`);
          }

            console.log(`✅ Campaign created: ${launchType} | ${complexity || 'N/A'} | ${campaignType} | POSM: ${posmOption} | 3*: ${threeStarOption}`);
          }
        }
      }
    }
  }
}

  
  


async runHallmarksTests({
  campaignFormPage,
  campaignPage,
  newWorkspaceName,
}) {
  const hallmarksTypes = [
    // 'Global Hallmarks'
    // ,
    // 'Holiday'
    // ,
    // 'China Specific Hallmarks'
    ,
  ];

  for (const hallmarkType of hallmarksTypes) {
    // Set control flags
    const skipSetPOSM = hallmarkType === 'Holiday';

    // Define Collector options per hallmark type
    let collectors = [];
    if (hallmarkType === 'Global Hallmarks') {
      collectors = [
        'No', 
        'Yes, Include for China', 
        'Yes, but NOT for China'];
    } else if (hallmarkType === 'Holiday') {
      collectors = ['Yes, Include for China', 'Yes, but NOT for China'];
    } else if (hallmarkType === 'China Specific Hallmarks') {
      collectors = [
        'Yes', 
        'No'];
    }


    // Define POSM and Set options based on hallmark type
    const setOptions = skipSetPOSM
      ? [null] // auto-handled internally, skip selection
      : ['No', 'Yes, DMI Produced', 'Yes, locally produced'];

    // Define POSM options
    const posmOptions = skipSetPOSM
      ? [null] // auto-handled internally, skip selection
      : (hallmarkType === 'China Specific Hallmarks'
        ? ['No', 'Yes, locally produced']
        : ['No', 'Yes, DMI Produced', 'Yes, locally produced']
      );

      
      const threeStarOptions = ['Yes', 'No'];


    for (const collector of collectors) {
      const complexities = collector === 'No' ? ['N/A'] : ['1T/2T', '3T'];

      for (const complexity of complexities) {
        for (const set of setOptions) {
          for (const posm of posmOptions) {
            for (const threeStarOption of threeStarOptions) {
            // Log Current Combo
            console.log(`\n\n🏷️ Hallmark: ${hallmarkType} | Collector: ${collector} | Complexity: ${complexity} | Set: ${set || 'Auto'} | POSM: ${posm || 'Auto'} | 3*: ${threeStarOption}`);
            const campaignName = `${hallmarkType} | ${collector} | ${complexity} | ${set || 'Auto'} | ${posm || 'Auto'} | ${threeStarOption}`;
            // Fill Form
            await campaignFormPage.uploadRandomCampaignLogo();
            await campaignFormPage.fillMultipleCampaignName(campaignName);
            // await campaignFormPage.fillCampaignName(); 
            await campaignFormPage.fillProductName();
            await campaignFormPage.chooseHallmarkCampaign();
            await campaignFormPage.selectHallmarkType(hallmarkType);
            await campaignFormPage.selectCollectorType(collector, hallmarkType); // Pass hallmarkType to adapt logic

            // Complexity
            if (complexity !== 'N/A') {
              await campaignFormPage.selectComplexityByOption(complexity);
            } else {
              console.log(`⏭️ Skipped Complexity selection as Collector is "No"`);
            }



            if (skipSetPOSM || set === null) {
              console.log('⏭️ Skipping Set selection (auto or not applicable)');
            } else {
              await campaignFormPage.selectSetOption(set);
            }
            
            
            if (!skipSetPOSM && posm !== null) {
              await campaignFormPage.selectPOSMOption(posm);
            } else {
              console.log('⏭️ Skipping POSM selection (auto or not applicable)');
            }
            

            // Continue Form
            await campaignFormPage.selectExpectedMADDate();
            if (threeStarOption === 'Yes') {
              await campaignFormPage.markThreeStarProjectYes();
            } else {
              await campaignFormPage.markThreeStarProjectNo();
            }
            
            await campaignFormPage.clickNextButton();

            // Validate Submission
            const headingVisible = await campaignFormPage.isCampaignNameHeadingVisible();
            if (!headingVisible) {
              throw new Error(`❌ Heading not visible for ${hallmarkType} | ${collector} | ${complexity}`);
            }

            const redirectedUrl = await campaignPage.clickRecapAndWaitForNewPage();
            if (!redirectedUrl.includes('dashboard')) {
              throw new Error(`❌ Dashboard not reached`);
            }

            // Prepare for next campaign
            await this.selectWorkspaceByPartialName(newWorkspaceName);
            await campaignPage.clickNewButton();

            const formVisible = await campaignPage.isCreateFormVisible();
            if (!formVisible) {
              throw new Error(`❌ Form not visible after clicking New`);
            }

            console.log(`✅ Hallmark Campaign Created: ${hallmarkType} | ${collector} | ${complexity} | Set: ${set || 'Auto'} | POSM: ${posm || 'Auto'} | 3*: ${threeStarOption}`);
          }
        }
        }
      }
    }
  }
}






async runSingleProductCampaign(scenario, {
  campaignFormPage,
  campaignPage,
  workspacePage
}) {
  const {
    launchType,
    complexity,
    campaignType,
    posmOption,
    threeStarOption,
    name
  } = scenario;

  console.log(`\n🚀 Running Product Campaign: ${name}`);

  await campaignFormPage.uploadRandomCampaignLogo();
  await campaignFormPage.fillMultipleCampaignName(name);
  await campaignFormPage.fillProductName();
  await campaignFormPage.chooseProductCampaign();
  await campaignFormPage.selectProductLaunchTypeByText(launchType);

  if (complexity) {
    try {
      await campaignFormPage.selectComplexityByOption(complexity);
    } catch (err) {
      console.warn(`⚠️ Could not select complexity "${complexity}": ${err.message}`);
      return;
    }
  }

  try {
    await campaignFormPage.selectCampaignTypeByText(campaignType);
  } catch (err) {
    console.warn(`⚠️ Could not select campaign type "${campaignType}": ${err.message}`);
    return;
  }

  // POSM
  if (posmOption === 'No') {
    await campaignFormPage.markPOSMNo();
  } else if (posmOption === 'Yes-DMI') {
    await campaignFormPage.markPOSMYes();
    await campaignFormPage.selectProductTypeRadioDMI();
  } else if (posmOption === 'Yes-Local') {
    await campaignFormPage.markPOSMYes();
    await campaignFormPage.selectProductTypeRadioLocal();
  }

  await campaignFormPage.selectExpectedMADDate();

  if (threeStarOption === 'Yes') {
    await campaignFormPage.markThreeStarProjectYes();
  } else {
    await campaignFormPage.markThreeStarProjectNo();
  }

  await this.driver.sleep(2000); // Ensure all fields are ready before clicking Next
  await campaignFormPage.clickNextButton();

  const headingVisible = await campaignFormPage.isCampaignNameHeadingVisible();
  if (!headingVisible) {
    await workspacePage.navigateToWorkspaces();
    throw new Error(`❌ Heading not visible: ${name}`);
  }
  

  const redirectedUrl = await campaignPage.clickRecapAndWaitForNewPage();
  if (!redirectedUrl.includes('dashboard')) {

    throw new Error(`❌ Dashboard not reached: ${name}`);
  }

  console.log(`✅ Created: ${name}`);
}





async runSingleHallmarkCampaign(scenario, {
  campaignFormPage,
  campaignPage,
  workspacePage
}) {
  const {
    hallmarkType,
    collector,
    complexity,
    setOption,
    posmOption,
    threeStarOption,
    name
  } = scenario;

  console.log(`\n🏷️ Running Hallmark Campaign: ${name}`);

  const skipSetPOSM = hallmarkType === 'Holiday';

  await campaignFormPage.uploadRandomCampaignLogo();
  await campaignFormPage.fillMultipleCampaignName(name);
  await campaignFormPage.fillProductName();
  await campaignFormPage.chooseHallmarkCampaign();
  await campaignFormPage.selectHallmarkType(hallmarkType);
  await campaignFormPage.selectCollectorType(collector, hallmarkType);

  if (complexity !== 'N/A') {
    await campaignFormPage.selectComplexityByOption(complexity);
  } else {
    // console.log(`⏭️ Skipped Complexity selection as Collector is "No"`);
  }

  if (!skipSetPOSM && setOption !== null) {
    await campaignFormPage.selectSetOption(setOption);
  } else {
    // console.log(`⏭️ Skipping Set selection`);
  }

  if (!skipSetPOSM && posmOption !== null) {
    await campaignFormPage.selectPOSMOption(posmOption);
  } else {
    // console.log(`⏭️ Skipping POSM selection`);
  }

  await campaignFormPage.selectExpectedMADDate();

  if (threeStarOption === 'Yes') {
    await campaignFormPage.markThreeStarProjectYes();
  } else {
    await campaignFormPage.markThreeStarProjectNo();
  }

  await this.driver.sleep(2000); // Ensure all fields are ready before clicking Next
  await campaignFormPage.clickNextButton();

  const headingVisible = await campaignFormPage.isCampaignNameHeadingVisible();
  if (!headingVisible) {
    await workspacePage.navigateToWorkspaces();
    throw new Error(`❌ Heading not visible: ${name}`);
  }

  const redirectedUrl = await campaignPage.clickRecapAndWaitForNewPage();
  if (!redirectedUrl.includes('dashboard')) {
    throw new Error(`❌ Dashboard not reached: ${name}`);
  }

  console.log(`✅ Created: ${name}`);
}





  
  
  
}


module.exports = MultipleCampaignPage;
