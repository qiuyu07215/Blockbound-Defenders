import {defineConfig} from '@playwright/test'
export default defineConfig({
 testDir:'e2e',workers:1,timeout:45000,
 use:{baseURL:'http://127.0.0.1:4367',channel:process.env.PW_CHANNEL||'chrome',viewport:{width:1366,height:768},trace:'retain-on-failure'},
 globalSetup:'./e2e/server.ts',
})
