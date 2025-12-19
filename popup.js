// Set today's date as default (timezone-safe)
document.addEventListener('DOMContentLoaded', () => {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  document.getElementById('date').value = `${yyyy}-${mm}-${dd}`;
  
  // Initialize detect button listener
  setupDetectButton();
});

// Load application count on startup
loadApplicationCount();

// Form submission handler
document.getElementById('jobForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  // Get the date input value (format: YYYY-MM-DD)
  const dateInput = document.getElementById('date').value;
  
  const application = {
    id: Date.now().toString(),
    company: document.getElementById('company').value.trim(),
    role: document.getElementById('role').value.trim(),
    email: document.getElementById('email').value.trim(),
    date: dateInput,
    timestamp: new Date().toISOString()
  };
  
  // Get existing applications from storage
  const result = await chrome.storage.local.get(['applications']);
  const applications = result.applications || [];
  
  // Add new application
  applications.push(application);
  
  // Save to storage
  await chrome.storage.local.set({ applications });
  
  // Show success message
  showStatus('Application saved successfully! ✓', 'success');
  
  // Reset form
  document.getElementById('jobForm').reset();
  
  // Set today's date again
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  document.getElementById('date').value = `${yyyy}-${mm}-${dd}`;
  
  // Update count
  loadApplicationCount();
});

// Setup detect button
function setupDetectButton() {
  const detectBtn = document.getElementById('detectBtn');
  
  if (!detectBtn) {
    console.error('Detect button not found!');
    return;
  }
  
  console.log('Detect button found, attaching listener');
  
  detectBtn.addEventListener('click', async () => {
    console.log('Detect button clicked!');
    
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab) {
        showStatus('No active tab found', 'error');
        return;
      }
      
      console.log('Current tab:', tab.url);
      
      // Check if we're on a supported site
      const url = tab.url;
      const supportedSites = ['linkedin.com', 'indeed.com', 'glassdoor.com', 'greenhouse.io', 
                             'lever.co', 'workday.com', 'handshake.com', 'joinhandshake.com', 
                             'interstride.com', 'ashbyhq.com'];
      const isSupported = supportedSites.some(site => url.includes(site)) || 
                         url.includes('career') || url.includes('jobs');
      
      if (!isSupported) {
        showStatus('Auto-detection works best on job sites', 'error');
        return;
      }
      
      showStatus('Detecting...', 'success');
      
      // Inject content script if needed
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['content.js']
        });
        console.log('Content script injected');
      } catch (e) {
        console.log('Content script may already be loaded:', e);
      }
      
      // Wait and get job info
      setTimeout(async () => {
        try {
          console.log('Sending message to content script...');
          const response = await chrome.tabs.sendMessage(tab.id, { action: 'getJobInfo' });
          
          console.log('Received response:', response);
          
          if (response && response.company && response.company.trim()) {
            document.getElementById('company').value = response.company.trim();
            console.log('Set company:', response.company);
          }
          
          if (response && response.role && response.role.trim()) {
            document.getElementById('role').value = response.role.trim();
            console.log('Set role:', response.role);
          }
          
          if (response && (response.company || response.role)) {
            showStatus('✓ Detected!', 'success');
          } else {
            showStatus('Could not detect. Try refreshing the job page.', 'error');
          }
        } catch (error) {
          console.error('Detection error:', error);
          showStatus('Detection failed. Make sure you\'re on a job posting.', 'error');
        }
      }, 1000);
      
    } catch (error) {
      console.error('Error:', error);
      showStatus('Detection failed', 'error');
    }
  });
}

// View all applications
document.getElementById('viewBtn').addEventListener('click', async () => {
  const result = await chrome.storage.local.get(['applications']);
  const applications = result.applications || [];
  
  if (applications.length === 0) {
    showStatus('No applications yet!', 'error');
    return;
  }
  
  chrome.windows.create({
    url: chrome.runtime.getURL('view.html'),
    type: 'popup',
    width: 800,
    height: 600
  });
});

// Export to Excel (CSV format)
document.getElementById('exportBtn').addEventListener('click', async () => {
  const result = await chrome.storage.local.get(['applications']);
  const applications = result.applications || [];
  
  if (applications.length === 0) {
    showStatus('No applications to export!', 'error');
    return;
  }
  
  let csv = 'Date Applied,Company Name,Job Role,Email Used\n';
  
  applications.forEach(app => {
    csv += `"${app.date}","${app.company}","${app.role}","${app.email}"\n`;
  });
  
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `job_applications_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  
  showStatus('Exported successfully! ✓', 'success');
});

// Clear all data
document.getElementById('clearBtn').addEventListener('click', async () => {
  if (confirm('Are you sure you want to delete all applications? This cannot be undone!')) {
    await chrome.storage.local.set({ applications: [] });
    showStatus('All data cleared!', 'error');
    loadApplicationCount();
  }
});

// Load and display application count
async function loadApplicationCount() {
  const result = await chrome.storage.local.get(['applications']);
  const applications = result.applications || [];
  document.getElementById('appCount').textContent = applications.length;
}

// Show status message
function showStatus(message, type) {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = `status ${type}`;
  status.style.display = 'block';
  
  setTimeout(() => {
    status.style.display = 'none';
  }, 3000);
}