const STORAGE_KEY = 'appointmentwithchris_appointments';
let currentView = 'book';

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initForms();
  initDataManagement();
  initModal();
  loadAppointments();
  setMinDate();
});

function setMinDate() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('appointment-date').min = today;
}

function initNavigation() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });
}

function switchView(view) {
  currentView = view;
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });
  document.querySelectorAll('.view').forEach(v => {
    v.classList.toggle('active', v.id === `${view}-view`);
  });
  
  if (view === 'appointments') loadAppointments();
}

function initForms() {
  document.getElementById('appointment-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = {
      id: generateId(),
      client_name: document.getElementById('client-name').value.trim(),
      client_email: document.getElementById('client-email').value.trim(),
      client_phone: document.getElementById('client-phone').value.trim(),
      date: document.getElementById('appointment-date').value,
      time: document.getElementById('appointment-time').value,
      appointment_type: document.getElementById('appointment-type').value,
      house_type: document.getElementById('house-type').value,
      house_size: document.getElementById('house-size').value.trim(),
      address: document.getElementById('address').value.trim(),
      notes: document.getElementById('notes').value.trim(),
      status: 'pending',
      created_at: new Date().toISOString()
    };
    
    if (!formData.client_name || !formData.date || !formData.time || !formData.appointment_type || !formData.house_type) {
      showToast('Please fill in all required fields', 'error');
      return;
    }
    
    const appointments = getAppointments();
    appointments.push(formData);
    saveAppointments(appointments);
    
    showToast('Appointment booked successfully! 🎉', 'success');
    document.getElementById('appointment-form').reset();
  });
}

function initDataManagement() {
  document.getElementById('export-data').addEventListener('click', () => {
    const appointments = getAppointments();
    const data = {
      appointments,
      exported_at: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `appointments-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Data exported!', 'success');
  });
  
  document.getElementById('import-data').addEventListener('click', () => {
    document.getElementById('import-file').click();
  });
  
  document.getElementById('import-file').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (data.appointments) {
          saveAppointments(data.appointments);
          loadAppointments();
          showToast('Data imported!', 'success');
        }
      } catch (err) {
        showToast('Failed to import data', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });
}

function initModal() {
  const modal = document.getElementById('modal');
  const closeBtn = document.querySelector('.modal-close');
  
  closeBtn.addEventListener('click', () => modal.classList.remove('active'));
  
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('active');
  });
  
  document.getElementById('confirm-btn').addEventListener('click', () => updateStatus('confirmed'));
  document.getElementById('complete-btn').addEventListener('click', () => updateStatus('completed'));
  document.getElementById('cancel-btn').addEventListener('click', () => updateStatus('cancelled'));
}

let currentAppointmentId = null;

function openModal(id) {
  currentAppointmentId = id;
  const appointments = getAppointments();
  const apt = appointments.find(a => a.id === id);
  if (!apt) return;
  
  const modalBody = document.getElementById('modal-body');
  modalBody.innerHTML = `
    <h2 style="margin-bottom: 20px; color: #1a1a2e;">${escapeHtml(apt.client_name)}</h2>
    
    <div class="detail-group">
      <label>Status</label>
      <p><span class="status ${apt.status}">${apt.status.toUpperCase()}</span></p>
    </div>
    
    <div class="detail-group">
      <label>Email</label>
      <p>${escapeHtml(apt.client_email || 'N/A')}</p>
    </div>
    
    <div class="detail-group">
      <label>Phone</label>
      <p>${escapeHtml(apt.client_phone || 'N/A')}</p>
    </div>
    
    <div class="detail-group">
      <label>Date & Time</label>
      <p>${formatDate(apt.date)} at ${formatTime(apt.time)}</p>
    </div>
    
    <div class="detail-group">
      <label>Appointment Type</label>
      <p>${formatAppointmentType(apt.appointment_type)}</p>
    </div>
    
    <div class="detail-group">
      <label>Property Type</label>
      <p>${formatHouseType(apt.house_type)}${apt.house_size ? ` (${escapeHtml(apt.house_size)} sq ft)` : ''}</p>
    </div>
    
    <div class="detail-group">
      <label>Address</label>
      <p>${escapeHtml(apt.address || 'N/A')}</p>
    </div>
    
    ${apt.notes ? `
    <div class="detail-group">
      <label>Notes</label>
      <p>${escapeHtml(apt.notes)}</p>
    </div>
    ` : ''}
    
    <div class="detail-group">
      <label>Booked On</label>
      <p>${formatDateTime(new Date(apt.created_at))}</p>
    </div>
  `;
  
  document.getElementById('modal').classList.add('active');
}

function updateStatus(status) {
  const appointments = getAppointments();
  const index = appointments.findIndex(a => a.id === currentAppointmentId);
  if (index === -1) return;
  
  appointments[index].status = status;
  saveAppointments(appointments);
  
  document.getElementById('modal').classList.remove('active');
  loadAppointments();
  showToast(`Appointment marked as ${status}!`, 'success');
}

function loadAppointments() {
  const appointments = getAppointments();
  const search = document.getElementById('search-filter').value.toLowerCase();
  const statusFilter = document.getElementById('status-filter').value;
  
  let filtered = appointments.filter(apt => {
    const matchesSearch = apt.client_name.toLowerCase().includes(search) || 
                          apt.client_email.toLowerCase().includes(search);
    const matchesStatus = !statusFilter || apt.status === statusFilter;
    return matchesSearch && matchesStatus;
  });
  
  // Sort by date (newest first)
  filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  
  const listEl = document.getElementById('appointments-list');
  
  if (filtered.length === 0) {
    listEl.innerHTML = '<p style="color: rgba(255,255,255,0.6); text-align: center; padding: 40px;">No appointments found</p>';
    return;
  }
  
  listEl.innerHTML = filtered.map(apt => `
    <div class="appointment-card status-${apt.status}" onclick="openModal('${apt.id}')">
      <div class="appointment-header">
        <h3>${escapeHtml(apt.client_name)}</h3>
        <span class="status ${apt.status}">${apt.status}</span>
      </div>
      <div class="appointment-details">
        <p><strong>📅</strong> ${formatDate(apt.date)} at ${formatTime(apt.time)}</p>
        <p><strong>🏠</strong> ${formatHouseType(apt.house_type)}</p>
        <p><strong>📋</strong> ${formatAppointmentType(apt.appointment_type)}</p>
      </div>
    </div>
  `).join('');
}

// Add event listeners for filters
document.getElementById('search-filter').addEventListener('input', loadAppointments);
document.getElementById('status-filter').addEventListener('change', loadAppointments);

// Data layer
function getAppointments() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

function saveAppointments(appointments) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

// Formatters
function formatDate(dateStr) {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

function formatTime(timeStr) {
  if (!timeStr) return '';
  const [hours, minutes] = timeStr.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
}

function formatDateTime(date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + 
         ' ' + 
         date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function formatAppointmentType(type) {
  const types = {
    'consultation': 'Initial Consultation',
    'design': 'Design Review',
    'site-visit': 'Site Visit',
    'followup': 'Follow-up Meeting',
    'material-selection': 'Material Selection',
    'other': 'Other'
  };
  return types[type] || type;
}

function formatHouseType(type) {
  const types = {
    'apartment': 'Apartment',
    'condo': 'Condo',
    'townhouse': 'Townhouse',
    'single-family': 'Single Family Home',
    'commercial': 'Commercial Space',
    'office': 'Office',
    'other': 'Other'
  };
  return types[type] || type;
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast ${type} show`;
  setTimeout(() => toast.classList.remove('show'), 3000);
}
