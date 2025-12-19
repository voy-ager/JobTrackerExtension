let allApplications = [];

// Set page title dynamically
document.addEventListener('DOMContentLoaded', () => {
  // Set title with emoji
  document.getElementById('pageTitle').textContent = '📊 My Job Applications';
  loadApplications();
});

async function loadApplications() {
  try {
    const result = await chrome.storage.local.get(['applications']);
    allApplications = result.applications || [];
    
    console.log('Loaded applications:', allApplications);
    console.log('Number of applications:', allApplications.length);
    
    // Sort by date (newest first)
    allApplications.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    updateStats();
    displayApplications(allApplications);
  } catch (error) {
    console.error('Error loading applications:', error);
  }
}

function updateStats() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
  
  document.getElementById('totalCount').textContent = allApplications.length;
  
  const thisMonth = allApplications.filter(app => 
    new Date(app.date) >= startOfMonth
  ).length;
  document.getElementById('thisMonth').textContent = thisMonth;
  
  const thisWeek = allApplications.filter(app => 
    new Date(app.date) >= startOfWeek
  ).length;
  document.getElementById('thisWeek').textContent = thisWeek;
}

function displayApplications(applications) {
  const container = document.getElementById('tableContainer');
  
  console.log('Displaying applications:', applications);
  
  if (!applications || applications.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h2>📭</h2>
        <p>No applications tracked yet!</p>
        <p style="margin-top: 10px;">Start applying to jobs and they'll appear here.</p>
      </div>
    `;
    return;
  }
  
  let tableHTML = `
    <table>
      <thead>
        <tr>
          <th>Date</th>
          <th>Company</th>
          <th>Role</th>
          <th>Email</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
  `;
  
  applications.forEach(app => {
    tableHTML += `
      <tr>
        <td>${formatDate(app.date)}</td>
        <td><strong>${escapeHtml(app.company)}</strong></td>
        <td>${escapeHtml(app.role)}</td>
        <td>${escapeHtml(app.email)}</td>
        <td>
          <button class="delete-btn" data-id="${app.id}">
            Delete
          </button>
        </td>
      </tr>
    `;
  });
  
  tableHTML += `
      </tbody>
    </table>
  `;
  
  container.innerHTML = tableHTML;
  
  // Add event listeners to all delete buttons
  const deleteButtons = document.querySelectorAll('.delete-btn');
  deleteButtons.forEach(button => {
    button.addEventListener('click', function() {
      const id = this.getAttribute('data-id');
      deleteApplication(id);
    });
  });
}

function formatDate(dateString) {
  if (!dateString) return 'N/A';
  
  // Split the YYYY-MM-DD string
  const parts = dateString.split('-');
  
  if (parts.length !== 3) return dateString;
  
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed
  const day = parseInt(parts[2], 10);
  
  // Create date in local timezone
  const date = new Date(year, month, day);
  
  // Format options
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

async function deleteApplication(id) {
  if (!confirm('Are you sure you want to delete this application?')) {
    return;
  }
  
  try {
    allApplications = allApplications.filter(app => app.id !== id);
    await chrome.storage.local.set({ applications: allApplications });
    
    updateStats();
    displayApplications(allApplications);
    
    console.log('Application deleted successfully, ID:', id);
  } catch (error) {
    console.error('Error deleting application:', error);
    alert('Failed to delete application. Please try again.');
  }
}

function searchApplications() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  
  if (!searchTerm) {
    displayApplications(allApplications);
    return;
  }
  
  const filtered = allApplications.filter(app => 
    app.company.toLowerCase().includes(searchTerm) ||
    app.role.toLowerCase().includes(searchTerm) ||
    app.email.toLowerCase().includes(searchTerm)
  );
  
  displayApplications(filtered);
}

function showAll() {
  document.getElementById('searchInput').value = '';
  displayApplications(allApplications);
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
  });
} else {
  setupEventListeners();
}

function setupEventListeners() {
  // Search button
  const searchBtn = document.getElementById('searchBtn');
  if (searchBtn) {
    searchBtn.addEventListener('click', searchApplications);
  }
  
  // Show All button
  const showAllBtn = document.getElementById('showAllBtn');
  if (showAllBtn) {
    showAllBtn.addEventListener('click', showAll);
  }
  
  // Search on Enter key
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        searchApplications();
      }
    });
  }
  
  // Load applications
  loadApplications();
}