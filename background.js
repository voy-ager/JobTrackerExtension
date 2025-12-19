// Background service worker for the extension

// Listen for extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // Initialize storage on first install
    chrome.storage.local.set({ applications: [] });
    
    // Open welcome page
    chrome.tabs.create({
      url: chrome.runtime.getURL('view.html')
    });
    
    console.log('Job Application Tracker installed successfully!');
  } else if (details.reason === 'update') {
    console.log('Job Application Tracker updated!');
  }
});

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'saveApplication') {
    saveApplicationFromContent(request.data).then(() => {
      sendResponse({ success: true });
    });
    return true; // Keep message channel open for async response
  }
});

// Function to save application from content script
async function saveApplicationFromContent(data) {
  const result = await chrome.storage.local.get(['applications']);
  const applications = result.applications || [];
  
  const application = {
    id: Date.now().toString(),
    company: data.company || 'Unknown Company',
    role: data.role || 'Unknown Role',
    email: data.email || '',
    date: new Date().toISOString().split('T')[0],
    timestamp: new Date().toISOString(),
    url: data.url || ''
  };
  
  applications.push(application);
  await chrome.storage.local.set({ applications });
  
  // Show notification badge
  chrome.action.setBadgeText({ text: applications.length.toString() });
  chrome.action.setBadgeBackgroundColor({ color: '#667eea' });
  
  console.log('Application saved:', application);
}

// Update badge count when storage changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.applications) {
    const newApplications = changes.applications.newValue || [];
    chrome.action.setBadgeText({ 
      text: newApplications.length > 0 ? newApplications.length.toString() : '' 
    });
  }
});

// Initialize badge on startup
chrome.storage.local.get(['applications'], (result) => {
  const applications = result.applications || [];
  if (applications.length > 0) {
    chrome.action.setBadgeText({ text: applications.length.toString() });
    chrome.action.setBadgeBackgroundColor({ color: '#667eea' });
  }
});