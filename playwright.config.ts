import {defineConfig,devices} from '@playwright/test';
const base=process.env.NEXT_PUBLIC_BASE_PATH||'';
export default defineConfig({
  testDir:'./tests/e2e',fullyParallel:false,workers:1,timeout:60000,
  expect:{timeout:12000},
  use:{channel:'chromium',baseURL:'http://127.0.0.1:3000',trace:{mode:'retain-on-failure',screenshots:false}},
  projects:[
    {name:'desktop',use:{...devices['Desktop Chrome'],viewport:{width:1440,height:900},reducedMotion:'no-preference'}},
    {name:'mobile',use:{...devices['iPhone 13'],defaultBrowserType:'chromium',viewport:{width:390,height:844},reducedMotion:'no-preference'}},
    {name:'reduced',use:{...devices['Desktop Chrome'],viewport:{width:1440,height:900},reducedMotion:'reduce'}},
  ],
  webServer:{command:'npm run start',url:'http://127.0.0.1:3000'+base+'/es/',reuseExistingServer:!process.env.CI,timeout:120000},
});
