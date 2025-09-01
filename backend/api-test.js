// API Endpoint Tester
const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5000/api';
const ENDPOINTS = [
  { path: '/', method: 'GET', name: 'Root endpoint' },
  { path: '/health', method: 'GET', name: 'Health check' },
  { path: '/auth/status', method: 'GET', name: 'Auth status', expectAuth: false },
  { path: '/sites', method: 'GET', name: 'List sites', expectAuth: true },
  { path: '/properties', method: 'GET', name: 'List properties', expectAuth: true }
];

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

console.log(`${colors.cyan}===================================`);
console.log(`🔍 API ENDPOINT TESTER`);
console.log(`===================================\n${colors.reset}`);

// Test a single endpoint
async function testEndpoint(endpoint) {
  const url = `${BASE_URL}${endpoint.path}`;
  console.log(`${colors.blue}Testing: ${endpoint.name} (${endpoint.method} ${url})${colors.reset}`);
  
  try {
    const response = await axios({
      method: endpoint.method,
      url,
      timeout: 5000
    });
    
    console.log(`${colors.green}✅ Status: ${response.status} ${response.statusText}${colors.reset}`);
    
    // Check if we got a proper response
    if (response.data) {
      console.log(`${colors.cyan}Response data:${colors.reset}`, 
        JSON.stringify(response.data, null, 2).substring(0, 200) + 
        (JSON.stringify(response.data, null, 2).length > 200 ? '...' : '')
      );
    }
    
    // Check auth requirements
    if (endpoint.expectAuth === true && response.status !== 401) {
      console.log(`${colors.yellow}⚠️  Note: This endpoint might not be properly secured. Expected 401 for unauthenticated request.${colors.reset}`);
    }
    
    return { success: true, status: response.status };
  } catch (error) {
    if (error.response) {
      // The server responded with a status code outside the 2xx range
      console.log(`${colors.yellow}⚠️  Status: ${error.response.status} ${error.response.statusText}${colors.reset}`);
      
      if (error.response.data) {
        console.log(`${colors.yellow}Response data:${colors.reset}`, 
          JSON.stringify(error.response.data, null, 2).substring(0, 200) + 
          (JSON.stringify(error.response.data, null, 2).length > 200 ? '...' : '')
        );
      }
      
      if (endpoint.expectAuth === true && error.response.status === 401) {
        console.log(`${colors.green}✓ Authentication is properly enforced${colors.reset}`);
      } else if (endpoint.expectAuth === false && error.response.status === 401) {
        console.log(`${colors.yellow}⚠️  Endpoint requires authentication but wasn't expected to${colors.reset}`);
      }
      
      return { success: false, status: error.response.status };
    } else if (error.request) {
      // The request was made but no response was received
      console.log(`${colors.red}❌ No response received. Is the server running?${colors.reset}`);
      return { success: false, status: 'no-response' };
    } else {
      // Something happened in setting up the request
      console.log(`${colors.red}❌ Error: ${error.message}${colors.reset}`);
      return { success: false, status: 'error' };
    }
  }
}

// Run tests for all endpoints
async function runTests() {
  console.log(`${colors.magenta}Testing connection to API server at ${BASE_URL}...\n${colors.reset}`);
  
  const results = {
    successful: 0,
    failed: 0,
    total: ENDPOINTS.length
  };
  
  for (const endpoint of ENDPOINTS) {
    const result = await testEndpoint(endpoint);
    result.success ? results.successful++ : results.failed++;
    console.log(''); // Add spacing between tests
  }
  
  console.log(`${colors.cyan}===================================`);
  console.log(`📊 TEST RESULTS SUMMARY`);
  console.log(`===================================`);
  console.log(`${colors.blue}Total endpoints tested: ${results.total}${colors.reset}`);
  console.log(`${colors.green}Successful responses: ${results.successful}${colors.reset}`);
  console.log(`${colors.red}Failed responses: ${results.failed}${colors.reset}`);
  console.log(`${colors.cyan}===================================\n${colors.reset}`);
  
  if (results.failed > 0) {
    console.log(`${colors.yellow}Some endpoints are not responding as expected. Make sure the backend server is running properly.${colors.reset}`);
    
    if (results.successful === 0) {
      console.log(`${colors.red}❌ All endpoints failed. The API server might not be running or might be experiencing issues.${colors.reset}`);
      console.log(`${colors.yellow}Try running:${colors.reset}`);
      console.log(`  1. ${colors.cyan}cd backend${colors.reset}`);
      console.log(`  2. ${colors.cyan}npm install${colors.reset} (if you haven't already)`);
      console.log(`  3. ${colors.cyan}npm run dev${colors.reset}`);
      console.log(`  4. Run this test again in a new terminal window${colors.reset}`);
    }
  } else {
    console.log(`${colors.green}✅ All endpoints are responding successfully!${colors.reset}`);
  }
}

// Check if axios is installed
try {
  require.resolve('axios');
  runTests();
} catch (e) {
  console.log(`${colors.yellow}⚠️  The 'axios' package is not installed. Installing it now...${colors.reset}`);
  
  const { execSync } = require('child_process');
  try {
    execSync('npm install axios', { stdio: 'inherit' });
    console.log(`${colors.green}✅ axios installed successfully. Running tests...${colors.reset}\n`);
    runTests();
  } catch (error) {
    console.log(`${colors.red}❌ Failed to install axios. Please run 'npm install axios' manually and try again.${colors.reset}`);
  }
}
