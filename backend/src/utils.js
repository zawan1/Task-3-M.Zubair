const crypto = require('crypto');

function createId(prefix) {
  return `${prefix}_${crypto.randomBytes(8).toString('hex')}`;
}

function createComplaintReference(existingCount) {
  const year = new Date().getFullYear();
  const sequence = String(existingCount + 1).padStart(3, '0');
  return `CMP-${year}-${sequence}`;
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function pickUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt
  };
}

function pickComplaint(complaint) {
  return {
    id: complaint.id,
    referenceNumber: complaint.referenceNumber,
    citizenId: complaint.citizenId,
    complaintCategory: complaint.complaintCategory,
    locationAddress: complaint.locationAddress,
    landmark: complaint.landmark,
    pincode: complaint.pincode,
    complaintDescription: complaint.complaintDescription,
    priorityLevel: complaint.priorityLevel,
    status: complaint.status,
    department: complaint.department,
    assignedOfficerId: complaint.assignedOfficerId || null,
    photoUrl: complaint.photoUrl || '',
    submittedAt: complaint.submittedAt,
    updatedAt: complaint.updatedAt,
    timeline: complaint.timeline,
    reporter: complaint.reporter
  };
}

module.exports = {
  createId,
  createComplaintReference,
  normalizeEmail,
  pickUser,
  pickComplaint
};
