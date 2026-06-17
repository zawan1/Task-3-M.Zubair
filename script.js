const STORAGE_KEY = 'municipalComplaints';
const COUNTER_KEY = 'municipalComplaintCounter';

const complaintForm = document.getElementById('complaintForm');
const trackForm = document.getElementById('trackForm');
const statusCard = document.getElementById('statusCard');
const trackEmptyState = document.getElementById('trackEmptyState');
const successMessage = document.getElementById('successMessage');
const complaintsList = document.getElementById('complaintsList');
const submitButton = document.getElementById('submitComplaint');
const statusFilter = document.getElementById('statusFilter');
const referenceInput = document.getElementById('referenceNumber');
const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.getElementById('primary-navigation');
const descriptionField = document.getElementById('complaintDescription');
const descriptionCounter = document.getElementById('descriptionCounter');
const photoInput = document.getElementById('photoUpload');
const photoPreview = document.getElementById('photoPreview');
const photoPreviewImage = document.getElementById('photoPreviewImage');

const fields = ['fullName', 'mobileNumber', 'emailAddress', 'complaintCategory', 'locationAddress', 'landmark', 'pincode', 'complaintDescription', 'photoUpload'];

const state = loadComplaints();
const touchedFields = new Set();
let submitAttempted = false;

function loadComplaints() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveComplaints() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getNextReferenceNumber() {
  const currentYear = new Date().getFullYear();
  const current = Number(localStorage.getItem(COUNTER_KEY) || 0) + 1;
  localStorage.setItem(COUNTER_KEY, String(current));
  return `CMP-${currentYear}-${String(current).padStart(3, '0')}`;
}

function formatDate(value) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(new Date(value));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function setFieldError(fieldId, message) {
  const errorNode = document.getElementById(`${fieldId}Error`);
  const input = document.getElementById(fieldId);
  if (errorNode) {
    errorNode.textContent = message;
  }
  if (input) {
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }
}

function getPriorityValue() {
  return complaintForm.querySelector('input[name="priorityLevel"]:checked')?.value || '';
}

function validateField(fieldId) {
  const field = document.getElementById(fieldId);
  const value = field?.value.trim() || '';
  let message = '';

  switch (fieldId) {
    case 'fullName':
      message = value ? '' : 'Full name is required.';
      break;
    case 'mobileNumber':
      message = /^\d{10}$/.test(value) ? '' : 'Enter exactly 10 digits.';
      break;
    case 'emailAddress':
      message = value && !/^\S+@\S+\.\S+$/.test(value) ? 'Enter a valid email address.' : '';
      break;
    case 'complaintCategory':
      message = value ? '' : 'Please select a complaint category.';
      break;
    case 'locationAddress':
      message = value ? '' : 'Location or address is required.';
      break;
    case 'pincode':
      message = /^\d{6}$/.test(value) ? '' : 'Enter exactly 6 digits.';
      break;
    case 'complaintDescription':
      message = value.length >= 20 ? '' : 'Description must contain at least 20 characters.';
      break;
    case 'photoUpload': {
      const file = field.files?.[0];
      if (!file) {
        message = '';
        break;
      }
      const isImage = file.type.startsWith('image/');
      const isAllowedSize = file.size <= 5 * 1024 * 1024;
      message = isImage && isAllowedSize ? '' : 'Photo must be an image and smaller than 5 MB.';
      break;
    }
    default:
      message = '';
  }

  const shouldShowError = touchedFields.has(fieldId) || submitAttempted;
  setFieldError(fieldId, shouldShowError ? message : '');
  return !message;
}

function validateForm() {
  const fieldResults = fields.map((fieldId) => validateField(fieldId));

  const requiredChecks = [
    document.getElementById('fullName').value.trim(),
    /^\d{10}$/.test(document.getElementById('mobileNumber').value.trim()),
    document.getElementById('complaintCategory').value.trim(),
    document.getElementById('locationAddress').value.trim(),
    /^\d{6}$/.test(document.getElementById('pincode').value.trim()),
    document.getElementById('complaintDescription').value.trim().length >= 20,
    getPriorityValue()
  ];

  const photoFile = photoInput.files?.[0];
  const photoValid = !photoFile || (photoFile.type.startsWith('image/') && photoFile.size <= 5 * 1024 * 1024);
  const email = document.getElementById('emailAddress').value.trim();
  const emailValid = !email || /^\S+@\S+\.\S+$/.test(email);

  const isValid = requiredChecks.every(Boolean) && photoValid && emailValid && fieldResults.every(Boolean);
  submitButton.disabled = !isValid;
  return isValid;
}

function updateDescriptionCounter() {
  descriptionCounter.textContent = `${descriptionField.value.length}/300`;
}

function updatePhotoPreview() {
  const file = photoInput.files?.[0];
  if (!file) {
    photoPreview.hidden = true;
    photoPreviewImage.removeAttribute('src');
    return;
  }

  if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
    photoPreview.hidden = true;
    photoPreviewImage.removeAttribute('src');
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    photoPreviewImage.src = reader.result;
    photoPreview.hidden = false;
  };
  reader.readAsDataURL(file);
}

function assignDepartment(category) {
  const map = {
    'Roads & Pavements': 'Public Works Department',
    'Water Supply': 'Water Board',
    Electricity: 'Power Distribution Department',
    'Sanitation & Garbage': 'Sanitation Department',
    Streetlights: 'Street Lighting Cell',
    'Public Transport': 'Transport Authority',
    Other: 'Municipal Operations'
  };

  return map[category] || 'Municipal Operations';
}

function createTimelineEntries(complaint) {
  return [
    `Submitted on: ${formatDate(complaint.submittedAt)}`,
    `Assigned to: ${complaint.department}`,
    `Last updated: ${formatDate(complaint.updatedAt)}`
  ];
}

function getStatusClass(status) {
  return `status-${status.toLowerCase().replace(/\s+/g, '-')}`;
}

function renderComplaintCard(complaint) {
  const timeline = complaint.timeline.map((entry) => `<li>${escapeHtml(entry)}</li>`).join('');
  statusCard.hidden = false;
  trackEmptyState.hidden = true;
  document.getElementById('statusReference').textContent = complaint.referenceNumber;
  document.getElementById('statusBadge').textContent = complaint.status;
  document.getElementById('statusBadge').className = `status-badge ${getStatusClass(complaint.status)}`;
  document.getElementById('statusValue').textContent = complaint.status;
  document.getElementById('statusDepartment').textContent = complaint.department;
  document.getElementById('statusSubmitted').textContent = formatDate(complaint.submittedAt);
  document.getElementById('statusUpdated').textContent = formatDate(complaint.updatedAt);
  document.getElementById('statusTimeline').innerHTML = timeline;
}

function renderTrackState(referenceNumber) {
  const complaint = state.find((item) => item.referenceNumber.toLowerCase() === referenceNumber.toLowerCase());
  if (!complaint) {
    statusCard.hidden = true;
    trackEmptyState.hidden = false;
    document.getElementById('trackError').textContent = 'No complaint found with this reference number.';
    return;
  }

  document.getElementById('trackError').textContent = '';
  renderComplaintCard(complaint);
}

function getFilteredComplaints() {
  const filterValue = statusFilter.value;
  return filterValue === 'All' ? state : state.filter((item) => item.status === filterValue);
}

function renderDashboard() {
  const visible = getFilteredComplaints();

  document.getElementById('totalComplaints').textContent = state.length;
  document.getElementById('pendingComplaints').textContent = state.filter((item) => item.status === 'Pending').length;
  document.getElementById('resolvedComplaints').textContent = state.filter((item) => item.status === 'Resolved').length;

  if (!visible.length) {
    complaintsList.innerHTML = '<article class="surface-card"><h3>No complaints to display</h3><p>Try a different status filter or submit a new complaint.</p></article>';
    return;
  }

  complaintsList.innerHTML = visible
    .map((complaint) => {
      return `
        <article class="surface-card complaint-item">
          <div class="complaint-item-header">
            <div>
              <p class="eyebrow">${escapeHtml(complaint.referenceNumber)}</p>
              <h3>${escapeHtml(complaint.complaintCategory)}</h3>
            </div>
            <div class="complaint-badges">
              <span class="mini-badge ${getStatusClass(complaint.status)}">${escapeHtml(complaint.status)}</span>
              <span class="mini-badge">${escapeHtml(complaint.priorityLevel)} priority</span>
            </div>
          </div>
          <p>${escapeHtml(complaint.locationAddress)}</p>
          <p><strong>Submitted:</strong> ${formatDate(complaint.submittedAt)}</p>
          <p><strong>Department:</strong> ${escapeHtml(complaint.department)}</p>
        </article>
      `;
    })
    .join('');
}

function toggleMenu(forceClose = false) {
  const isOpen = siteNav.classList.contains('is-open');
  const nextState = forceClose ? false : !isOpen;
  siteNav.classList.toggle('is-open', nextState);
  menuToggle.setAttribute('aria-expanded', String(nextState));
}

function scrollToSection(hash) {
  const target = document.querySelector(hash);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

complaintForm.addEventListener('input', (event) => {
  if (event.target.matches('input, select, textarea')) {
    touchedFields.add(event.target.id);
  }
  if (event.target.id === 'complaintDescription') {
    updateDescriptionCounter();
  }
  if (event.target.id === 'photoUpload') {
    updatePhotoPreview();
  }
  if (event.target.matches('input, select, textarea')) {
    validateField(event.target.id);
    validateForm();
  }
});

complaintForm.addEventListener('change', (event) => {
  if (event.target.name === 'priorityLevel') {
    validateForm();
  }
});

complaintForm.addEventListener('submit', (event) => {
  event.preventDefault();
  submitAttempted = true;

  if (!validateForm()) {
    return;
  }

  const referenceNumber = getNextReferenceNumber();
  const complaint = {
    referenceNumber,
    fullName: document.getElementById('fullName').value.trim(),
    mobileNumber: document.getElementById('mobileNumber').value.trim(),
    emailAddress: document.getElementById('emailAddress').value.trim(),
    complaintCategory: document.getElementById('complaintCategory').value,
    locationAddress: document.getElementById('locationAddress').value.trim(),
    landmark: document.getElementById('landmark').value.trim(),
    pincode: document.getElementById('pincode').value.trim(),
    complaintDescription: document.getElementById('complaintDescription').value.trim(),
    priorityLevel: getPriorityValue(),
    status: 'Pending',
    department: assignDepartment(document.getElementById('complaintCategory').value),
    submittedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    timeline: []
  };

  complaint.timeline = createTimelineEntries(complaint);
  state.unshift(complaint);
  saveComplaints();
  renderDashboard();
  renderComplaintCard(complaint);
  referenceInput.value = referenceNumber;
  successMessage.hidden = false;
  successMessage.innerHTML = `<strong>Complaint ID:</strong> ${escapeHtml(referenceNumber)}<br />Your complaint has been submitted successfully. Keep this ID to track the status.`;
  complaintForm.reset();
  submitAttempted = false;
  touchedFields.clear();
  descriptionCounter.textContent = '0/300';
  photoPreview.hidden = true;
  photoPreviewImage.removeAttribute('src');
  submitButton.disabled = true;
  fields.forEach((fieldId) => setFieldError(fieldId, ''));
  document.getElementById('fullName').focus();
  scrollToSection('#track');
});

trackForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const referenceNumber = referenceInput.value.trim();
  if (!referenceNumber) {
    document.getElementById('trackError').textContent = 'Enter a complaint reference number.';
    statusCard.hidden = true;
    trackEmptyState.hidden = false;
    return;
  }
  renderTrackState(referenceNumber);
});

statusFilter.addEventListener('change', renderDashboard);
menuToggle.addEventListener('click', () => toggleMenu());
siteNav.addEventListener('click', (event) => {
  if (event.target.matches('a[href^="#"]')) {
    event.preventDefault();
    const hash = event.target.getAttribute('href');
    toggleMenu(true);
    scrollToSection(hash);
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth >= 768) {
    toggleMenu(true);
  }
});

[...fields, 'priorityLevel'].forEach((fieldId) => {
  const field = document.getElementById(fieldId);
  if (field) {
    field.addEventListener('blur', () => {
      touchedFields.add(fieldId);
      validateField(fieldId);
      validateForm();
    });
  }
});

referenceInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    trackForm.requestSubmit();
  }
});

updateDescriptionCounter();
renderDashboard();
validateForm();
