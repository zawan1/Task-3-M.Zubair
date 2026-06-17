const { getComplaints, setComplaints } = require('../store');
const { createId, createComplaintReference, pickComplaint } = require('../utils');

function buildDepartment(category) {
  const normalized = String(category || '').toLowerCase();

  if (normalized.includes('road')) return 'Public Works Department';
  if (normalized.includes('water')) return 'Water Board';
  if (normalized.includes('electric')) return 'Power Distribution Department';
  if (normalized.includes('sanitation') || normalized.includes('garbage')) return 'Sanitation Department';
  if (normalized.includes('street')) return 'Street Lighting Cell';
  if (normalized.includes('transport')) return 'Transport Authority';
  return 'Municipal Operations';
}

function createTimelineEntry(action, actorName, note) {
  return {
    action,
    actorName,
    note,
    at: new Date().toISOString()
  };
}

function listComplaints({ status, citizenId, search }) {
  return getComplaints()
    .filter((complaint) => !status || complaint.status === status)
    .filter((complaint) => !citizenId || complaint.citizenId === citizenId)
    .filter((complaint) => {
      if (!search) {
        return true;
      }

      const normalized = search.toLowerCase();
      return [
        complaint.referenceNumber,
        complaint.complaintCategory,
        complaint.locationAddress,
        complaint.complaintDescription,
        complaint.status,
        complaint.department,
        complaint.reporter?.name,
        complaint.reporter?.phone
      ].some((value) => String(value || '').toLowerCase().includes(normalized));
    })
    .map(pickComplaint)
    .sort((left, right) => right.submittedAt.localeCompare(left.submittedAt));
}

function getComplaintByReference(referenceNumber) {
  return getComplaints().find((complaint) => complaint.referenceNumber === referenceNumber) || null;
}

function createComplaint(payload, user) {
  const complaints = getComplaints();
  const referenceNumber = createComplaintReference(complaints.length);
  const now = new Date().toISOString();
  const complaint = {
    id: createId('cmp'),
    referenceNumber,
    citizenId: user.id,
    complaintCategory: payload.complaintCategory.trim(),
    locationAddress: payload.locationAddress.trim(),
    landmark: payload.landmark?.trim() || '',
    pincode: payload.pincode.trim(),
    complaintDescription: payload.complaintDescription.trim(),
    priorityLevel: payload.priorityLevel,
    status: 'Pending',
    department: buildDepartment(payload.complaintCategory),
    assignedOfficerId: null,
    photoUrl: payload.photoUrl?.trim() || '',
    submittedAt: now,
    updatedAt: now,
    reporter: {
      name: user.name,
      email: user.email,
      role: user.role
    },
    timeline: [createTimelineEntry('submitted', user.name, 'Complaint submitted.')]
  };

  setComplaints([complaint, ...complaints]);
  return pickComplaint(complaint);
}

function updateComplaint(referenceNumber, payload, user) {
  const complaints = getComplaints();
  const index = complaints.findIndex((complaint) => complaint.referenceNumber === referenceNumber);

  if (index === -1) {
    const error = new Error('Complaint not found.');
    error.statusCode = 404;
    throw error;
  }

  const complaint = complaints[index];
  const isOwner = complaint.citizenId === user.id;
  const isAdmin = user.role === 'admin';

  if (!isOwner && !isAdmin) {
    const error = new Error('You cannot modify this complaint.');
    error.statusCode = 403;
    throw error;
  }

  if (complaint.status !== 'Pending' && !isAdmin) {
    const error = new Error('Only pending complaints can be edited by the requester.');
    error.statusCode = 409;
    throw error;
  }

  const now = new Date().toISOString();
  const nextComplaint = {
    ...complaint,
    ...payload,
    landmark: payload.landmark !== undefined ? payload.landmark.trim() : complaint.landmark,
    department: payload.complaintCategory ? buildDepartment(payload.complaintCategory) : complaint.department,
    updatedAt: now,
    timeline: [...complaint.timeline, createTimelineEntry('updated', user.name, 'Complaint details updated.')]
  };

  complaints[index] = nextComplaint;
  setComplaints(complaints);
  return pickComplaint(nextComplaint);
}

function updateComplaintStatus(referenceNumber, status, user) {
  const complaints = getComplaints();
  const index = complaints.findIndex((complaint) => complaint.referenceNumber === referenceNumber);

  if (index === -1) {
    const error = new Error('Complaint not found.');
    error.statusCode = 404;
    throw error;
  }

  const complaint = complaints[index];
  const now = new Date().toISOString();
  const nextComplaint = {
    ...complaint,
    status,
    updatedAt: now,
    timeline: [...complaint.timeline, createTimelineEntry('status_changed', user.name, `Status changed to ${status}.`)]
  };

  complaints[index] = nextComplaint;
  setComplaints(complaints);
  return pickComplaint(nextComplaint);
}

function assignComplaint(referenceNumber, payload, user) {
  const complaints = getComplaints();
  const index = complaints.findIndex((complaint) => complaint.referenceNumber === referenceNumber);

  if (index === -1) {
    const error = new Error('Complaint not found.');
    error.statusCode = 404;
    throw error;
  }

  const complaint = complaints[index];
  const now = new Date().toISOString();
  const nextComplaint = {
    ...complaint,
    assignedOfficerId: payload.assignedOfficerId || null,
    department: payload.department ? String(payload.department).trim() : complaint.department,
    updatedAt: now,
    timeline: [...complaint.timeline, createTimelineEntry('assigned', user.name, 'Complaint assignment updated.')]
  };

  complaints[index] = nextComplaint;
  setComplaints(complaints);
  return pickComplaint(nextComplaint);
}

function removeComplaint(referenceNumber, user) {
  const complaints = getComplaints();
  const index = complaints.findIndex((complaint) => complaint.referenceNumber === referenceNumber);

  if (index === -1) {
    const error = new Error('Complaint not found.');
    error.statusCode = 404;
    throw error;
  }

  const complaint = complaints[index];
  const isOwner = complaint.citizenId === user.id;
  const isAdmin = user.role === 'admin';

  if (!isOwner && !isAdmin) {
    const error = new Error('You cannot delete this complaint.');
    error.statusCode = 403;
    throw error;
  }

  complaints.splice(index, 1);
  setComplaints(complaints);
}

module.exports = {
  listComplaints,
  getComplaintByReference,
  createComplaint,
  updateComplaint,
  updateComplaintStatus,
  assignComplaint,
  removeComplaint
};
