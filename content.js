// Universal job detection content script
console.log('Job Tracker loaded on:', window.location.href);

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getJobInfo') {
    console.log('Detection requested...');
    const jobInfo = extractJobInfo();
    console.log('Detected:', jobInfo);
    sendResponse(jobInfo);
  }
  return true;
});

// Extract job information from the current page
function extractJobInfo() {
  const jobInfo = {
    company: '',
    role: '',
    url: window.location.href
  };
  
  const hostname = window.location.hostname.toLowerCase();
  console.log('Detecting on:', hostname);
  
  // LinkedIn detection
  if (hostname.includes('linkedin.com')) {
    console.log('LinkedIn detected');
    
    const companySelectors = [
      '.job-details-jobs-unified-top-card__company-name a',
      '.job-details-jobs-unified-top-card__company-name',
      '.topcard__org-name-link',
      '.jobs-unified-top-card__company-name a',
      '.jobs-unified-top-card__company-name',
      '.job-details-jobs-unified-top-card__primary-description a',
      '[data-test-id="job-posting-company-name"]',
      '.jobs-company__box a',
      '.ember-view.jobs-unified-top-card__company-name'
    ];
    
    for (let selector of companySelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        jobInfo.company = element.textContent.trim();
        break;
      }
    }
    
    const roleSelectors = [
      '.job-details-jobs-unified-top-card__job-title h1',
      '.job-details-jobs-unified-top-card__job-title',
      '.topcard__title',
      '.jobs-unified-top-card__job-title h1',
      '.jobs-unified-top-card__job-title',
      '[data-test-id="job-posting-title"]',
      '.jobs-details-top-card__job-title h2',
      '.t-24.t-bold'
    ];
    
    for (let selector of roleSelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        jobInfo.role = element.textContent.trim();
        break;
      }
    }
  }
  
  // Indeed detection
  else if (hostname.includes('indeed.com')) {
    console.log('Indeed detected');
    
    const companySelectors = [
      '[data-company-name="true"]',
      '.jobsearch-InlineCompanyRating-companyHeader',
      '[data-testid="inlineHeader-companyName"]',
      '[data-testid="company-name"]',
      '.css-1cxc9zk',
      '.jobsearch-CompanyInfoWithoutHeaderImage'
    ];
    
    for (let selector of companySelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        jobInfo.company = element.textContent.trim();
        break;
      }
    }
    
    const roleSelectors = [
      '.jobsearch-JobInfoHeader-title',
      'h1.icl-u-xs-mb--xs',
      '[data-testid="jobsearch-JobInfoHeader-title"]',
      'h1[class*="jobsearch-JobInfoHeader"]',
      '.jobsearch-JobInfoHeader-title-container h1'
    ];
    
    for (let selector of roleSelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        jobInfo.role = element.textContent.trim();
        break;
      }
    }
  }
  
  // Glassdoor detection
  else if (hostname.includes('glassdoor.com')) {
    console.log('Glassdoor detected');
    
    const companySelectors = [
      '[data-test="employerName"]',
      '[data-test="employer-name"]',
      '.css-87uc0g',
      '.EmployerProfile_employerName__Xemli',
      'div[class*="EmployerProfile"] a'
    ];
    
    for (let selector of companySelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        jobInfo.company = element.textContent.trim();
        break;
      }
    }
    
    const roleSelectors = [
      '[data-test="job-title"]',
      '[data-test="jobTitle"]',
      'h1[class*="JobDetails"]',
      '.JobDetails_jobTitle__Rw_gn',
      'h1'
    ];
    
    for (let selector of roleSelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        jobInfo.role = element.textContent.trim();
        break;
      }
    }
  }
  
  // Handshake detection
  else if (hostname.includes('handshake.com') || hostname.includes('joinhandshake.com')) {
    console.log('Handshake detected');
    
    const companySelectors = [
      '[data-hook="employer-name"]',
      '.style__employer-name___',
      'a[href*="/employers/"]',
      'div[class*="employer-name"]',
      'h2 a',
      '.style__company-name___'
    ];
    
    for (let selector of companySelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        jobInfo.company = element.textContent.trim();
        break;
      }
    }
    
    const roleSelectors = [
      '[data-hook="job-title"]',
      'h1[class*="title"]',
      '.style__job-title___',
      'h1',
      'h2[class*="job"]'
    ];
    
    for (let selector of roleSelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        jobInfo.role = element.textContent.trim();
        break;
      }
    }
  }
  
  // Interstride detection
  else if (hostname.includes('interstride.com')) {
    console.log('Interstride detected');
    
    const companySelectors = [
      '.company-name',
      '[class*="company"]',
      'a[href*="/companies/"]',
      'div[class*="CompanyName"]'
    ];
    
    for (let selector of companySelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        jobInfo.company = element.textContent.trim();
        break;
      }
    }
    
    const roleSelectors = [
      '.job-title',
      'h1[class*="title"]',
      '[class*="JobTitle"]',
      'h1',
      'h2'
    ];
    
    for (let selector of roleSelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        jobInfo.role = element.textContent.trim();
        break;
      }
    }
  }
  // Ashby detection
  else if (hostname.includes('ashbyhq.com')) {
    console.log('Ashby detected');
    
    // Company name - try multiple selectors
    const companySelectors = [
      'a[href*="/jobs/"] h2',
      '[class*="CompanyName"]',
      'header h2',
      'h2',
      'a[class*="company"]'
    ];
    
    for (let selector of companySelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim() && element.textContent.length < 100) {
        jobInfo.company = element.textContent.trim();
        break;
      }
    }
    
    // If not found, try to extract from page title or URL
    if (!jobInfo.company) {
      const pageTitle = document.title;
      const match = pageTitle.match(/(.+?)\s*[-–|]/);
      if (match) {
        jobInfo.company = match[1].trim();
      }
    }
    
    // Job title
    const roleSelectors = [
      'h1',
      '[class*="JobTitle"]',
      '[class*="job-title"]',
      'h1[class*="title"]',
      'div[class*="title"] h1'
    ];
    
    for (let selector of roleSelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim() && element.textContent.length < 150) {
        jobInfo.role = element.textContent.trim();
        break;
      }
    }
  }
  // Greenhouse detection
  else if (hostname.includes('greenhouse.io')) {
    console.log('Greenhouse detected');
    
    const urlParts = window.location.hostname.split('.');
    if (urlParts.length > 0) {
      jobInfo.company = urlParts[0].replace('boards', '').charAt(0).toUpperCase() + urlParts[0].slice(1);
    }
    
    const roleSelectors = [
      '.app-title',
      'h1.app-title',
      '[class*="job-title"]',
      'h1'
    ];
    
    for (let selector of roleSelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        jobInfo.role = element.textContent.trim();
        break;
      }
    }
  }
  
  // Lever detection
  else if (hostname.includes('lever.co')) {
    console.log('Lever detected');
    
    const urlMatch = window.location.hostname.match(/jobs\.([^.]+)\.com/);
    if (urlMatch) {
      jobInfo.company = urlMatch[1].charAt(0).toUpperCase() + urlMatch[1].slice(1);
    }
    
    const roleSelectors = [
      '.posting-headline h2',
      'h2',
      '[class*="posting-title"]',
      '.posting-title'
    ];
    
    for (let selector of roleSelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        jobInfo.role = element.textContent.trim();
        break;
      }
    }
  }
  
  // Workday detection
  else if (hostname.includes('workday.com') || hostname.includes('myworkdayjobs.com')) {
    console.log('Workday detected');
    
    const roleSelectors = [
      '[data-automation-id="jobPostingHeader"]',
      'h3[class*="title"]',
      'h2[data-automation-id*="jobTitle"]',
      'h3'
    ];
    
    for (let selector of roleSelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        jobInfo.role = element.textContent.trim();
        break;
      }
    }
    
    const companySelectors = [
      '[data-automation-id="jobPostingCompany"]',
      '[class*="company"]',
      'span[title]'
    ];
    
    for (let selector of companySelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        jobInfo.company = element.textContent.trim();
        break;
      }
    }
    
    // Extract company from URL if not found
    if (!jobInfo.company) {
      const match = hostname.match(/([^.]+)\.myworkdayjobs\.com/);
      if (match) {
        jobInfo.company = match[1].charAt(0).toUpperCase() + match[1].slice(1);
      }
    }
  }
  
  // Generic company career page detection
  else if (hostname.includes('career') || hostname.includes('jobs') || 
           window.location.pathname.includes('career') || 
           window.location.pathname.includes('jobs')) {
    console.log('Generic career page detected');
    
    // Try to extract company from domain
    const domainParts = hostname.replace('www.', '').split('.');
    if (domainParts.length >= 2) {
      const companyName = domainParts[0];
      jobInfo.company = companyName.charAt(0).toUpperCase() + companyName.slice(1);
    }
    
    // Generic role selectors
    const roleSelectors = [
      'h1',
      '[class*="job-title"]',
      '[class*="jobTitle"]',
      '[class*="position"]',
      '[id*="job-title"]',
      'h2',
      'h3'
    ];
    
    for (let selector of roleSelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim() && element.textContent.length < 150) {
        jobInfo.role = element.textContent.trim();
        break;
      }
    }
  }
  
  // Final cleanup
  if (jobInfo.company) {
    jobInfo.company = cleanText(jobInfo.company);
  }
  if (jobInfo.role) {
    jobInfo.role = cleanText(jobInfo.role);
  }
  
  console.log('Final detected info:', jobInfo);
  return jobInfo;
}

// Clean extracted text
function cleanText(text) {
  return text
    .replace(/\s+/g, ' ') // Multiple spaces to single
    .replace(/[\n\r\t]/g, ' ') // Remove newlines/tabs
    .trim()
    .substring(0, 200); // Limit length
}

// Monitor for Apply button clicks
document.addEventListener('click', (e) => {
  const target = e.target;
  const buttonText = target.textContent.toLowerCase();
  
  if (buttonText.includes('apply') || 
      buttonText.includes('submit') ||
      target.classList.toString().toLowerCase().includes('apply')) {
    
    setTimeout(() => {
      showNotification();
    }, 2000);
  }
});

// Show notification banner
function showNotification() {
  if (document.getElementById('job-tracker-notification')) {
    return;
  }
  
  const notification = document.createElement('div');
  notification.id = 'job-tracker-notification';
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 20px;
    border-radius: 10px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.3);
    z-index: 999999;
    font-family: Arial, sans-serif;
    max-width: 300px;
    animation: slideIn 0.3s ease-out;
  `;
  
  notification.innerHTML = `
    <style>
      @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
    </style>
    <div style="font-size: 18px; font-weight: bold; margin-bottom: 10px;">
      📋 Track this application!
    </div>
    <div style="font-size: 14px; margin-bottom: 15px;">
      Click the extension icon to save your application details.
    </div>
    <button id="dismiss-notification" style="
      background: white;
      color: #667eea;
      border: none;
      padding: 8px 16px;
      border-radius: 5px;
      cursor: pointer;
      font-weight: bold;
      width: 100%;
    ">
      Got it!
    </button>
  `;
  
  document.body.appendChild(notification);
  
  document.getElementById('dismiss-notification').addEventListener('click', () => {
    notification.remove();
  });
  
  setTimeout(() => {
    if (notification.parentElement) {
      notification.remove();
    }
  }, 10000);
}

console.log('Job Tracker content script ready!');