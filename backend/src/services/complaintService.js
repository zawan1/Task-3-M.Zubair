const { pool } = require('../db/pool');
const complaintRepo = require('../repositories/complaintRepository');
const { buildDepartmentFromCategory } = require('../utils');

function createTimelineEntry(action, actorName, note) {
  return {
    action,
    actorName,
    note,
    at: new Date().toISOString()
  };
}

async function listComplaints({ status, citizenId, search }) {
  return complaintRepo.listComplaints({ status, citizenId, search });
}

async function getComplaintByReference(referenceNumber) {
  return complaintRepo.getComplaintByReference(referenceNumber);
}

async function createComplaint(payload, user) {
  const department = buildDepartmentFromCategory(payload.complaintCategory);

  const created = await complaintRepo.createComplaint({
    citizenId: user.id,
    complaintCategory: payload.complaintCategory.trim(),
    locationAddress: payload.locationAddress.trim(),
    landmark: payload.landmark?.trim() || '',
    pincode: payload.pincode.trim(),
    complaintDescription: payload.complaintDescription.trim(),
    priorityLevel: payload.priorityLevel,
    photoUrl: payload.photoUrl?.trim() || '',
    department
  });

  const timeline = [createTimelineEntry('submitted', user.name, 'Complaint submitted.')];
  // Ensure timeline is set (repo initializes one entry, but keep consistent).
  await pool.query(
    `UPDATE complaints SET timeline = $1::jsonb, updated_at = NOW() WHERE reference_number = $2`,
    [JSON.stringify(timeline), created.referenceNumber]
  );

  return await complaintRepo.getComplaintByReference(created.referenceNumber);
}

async function updateComplaint(referenceNumber, payload, user) {
  const existing = await complaintRepo.getComplaintByReference(referenceNumber);
  if (!existing) {
    const error = new Error('Complaint not found.');
    error.statusCode = 404;
    throw error;
  }

  const isOwner = existing.citizenId === user.id;
  const isAdmin = user.role === 'admin';

  if (!isOwner && !isAdmin) {
    const error = new Error('You cannot modify this complaint.');
    error.statusCode = 403;
    throw error;
  }

  if (existing.status !== 'Pending' && !isAdmin) {
    const error = new Error('Only pending complaints can be edited by the requester.');
    error.statusCode = 409;
    throw error;
  }

  const nextDepartment = payload.complaintCategory ? buildDepartmentFromCategory(payload.complaintCategory) : existing.department;

  const updated = await complaintRepo.updateComplaint(
    referenceNumber,
    {
      complaintCategory: payload.complaintCategory ? payload.complaintCategory.trim() : existing.complaintCategory,
      locationAddress: payload.locationAddress ? payload.locationAddress.trim() : existing.locationAddress,
      landmark: payload.landmark !== undefined ? (payload.landmark || '').trim() : existing.landmark,
      pincode: payload.pincode ? payload.pincode.trim() : existing.pincode,
      complaintDescription: payload.complaintDescription ? payload.complaintDescription.trim() : existing.complaintDescription,
      priorityLevel: payload.priorityLevel ? payload.priorityLevel : existing.priorityLevel,
      department: nextDepartment
    },
    createTimelineEntry('updated', user.name, 'Complaint details updated.')
  );

  if (!updated) {
    const error = new Error('Complaint not found.');
    error.statusCode = 404;
    throw error;
  }

  return updated;
}

async function updateComplaintStatus(referenceNumber, status, user) {
  const existing = await complaintRepo.getComplaintByReference(referenceNumber);
  if (!existing) {
    const error = new Error('Complaint not found.');
    error.statusCode = 404;
    throw error;
  }

  const updated = await complaintRepo.updateComplaintStatus(
    referenceNumber,
    status,
    createTimelineEntry('status_changed', user.name, `Status changed to ${status}.`)
  );

  return updated;
}

async function assignComplaint(referenceNumber, payload, user) {
  const existing = await complaintRepo.getComplaintByReference(referenceNumber);
  if (!existing) {
    const error = new Error('Complaint not found.');
    error.statusCode = 404;
    throw error;
  }

  // payload may include assignedOfficerId and/or department
  const nextDepartment = payload.department ? String(payload.department).trim() : existing.department;
  const assignedOfficerId = payload.assignedOfficerId || null;

  const updated = await complaintRepo.updateAssignment(
    referenceNumber,
    assignedOfficerId,
    nextDepartment,
    createTimelineEntry('assigned', user.name, 'Complaint assignment updated.')
  );

  return updated;
}

async function removeComplaint(referenceNumber, user) {
  const existing = await complaintRepo.getComplaintByReference(referenceNumber);
  if (!existing) {
    const error = new Error('Complaint not found.');
    error.statusCode = 404;
    throw error;
  }

  const isOwner = existing.citizenId === user.id;
  const isAdmin = user.role === 'admin';

  if (!isOwner && !isAdmin) {
    const error = new Error('You cannot delete this complaint.');
    error.statusCode = 403;
    throw error;
  }

  await complaintRepo.deleteComplaint(referenceNumber);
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

