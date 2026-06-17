const express = require('express');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const {
  complaintAssignmentSchema,
  complaintCreateSchema,
  complaintParamsSchema,
  complaintQuerySchema,
  complaintStatusSchema,
  complaintUpdateSchema
} = require('../validation');
const {
  assignComplaint,
  createComplaint,
  getComplaintByReference,
  listComplaints,
  removeComplaint,
  updateComplaint,
  updateComplaintStatus
} = require('../services/complaintService');
const { pickComplaint } = require('../utils');

const router = express.Router();

router.get('/', authenticate, (req, res) => {
  const query = complaintQuerySchema.parse(req.query);
  const { status, search, page, limit } = query;
  const citizenId = req.user.role === 'citizen' ? req.user.id : undefined;
  const complaints = listComplaints({ status, citizenId, search });
  const startIndex = (page - 1) * limit;

  res.status(200).json({
    success: true,
    data: {
      complaints: complaints.slice(startIndex, startIndex + limit),
      pagination: {
        page,
        limit,
        total: complaints.length,
        pages: Math.max(1, Math.ceil(complaints.length / limit))
      }
    }
  });
});

router.post('/', authenticate, (req, res, next) => {
  try {
    const payload = complaintCreateSchema.parse(req.body);
    const complaint = createComplaint(payload, req.user);

    res.status(201).json({
      success: true,
      message: 'Complaint created successfully.',
      data: {
        complaint
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:referenceNumber', authenticate, (req, res, next) => {
  try {
    const { referenceNumber } = complaintParamsSchema.parse(req.params);
    const complaint = getComplaintByReference(req.params.referenceNumber);

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    const canView = req.user.role === 'admin' || complaint.citizenId === req.user.id;
    if (!canView) {
      return res.status(403).json({ success: false, message: 'You cannot view this complaint.' });
    }

    return res.status(200).json({
      success: true,
      data: {
        complaint: pickComplaint(complaint)
      }
    });
  } catch (error) {
    next(error);
  }
});

router.patch('/:referenceNumber', authenticate, (req, res, next) => {
  try {
    complaintParamsSchema.parse(req.params);
    const payload = complaintUpdateSchema.parse(req.body);
    const complaint = updateComplaint(req.params.referenceNumber, payload, req.user);

    res.status(200).json({
      success: true,
      message: 'Complaint updated successfully.',
      data: {
        complaint
      }
    });
  } catch (error) {
    next(error);
  }
});

router.patch('/:referenceNumber/status', authenticate, authorizeRoles('admin'), (req, res, next) => {
  try {
    complaintParamsSchema.parse(req.params);
    const payload = complaintStatusSchema.parse(req.body);
    const complaint = updateComplaintStatus(req.params.referenceNumber, payload.status, req.user);

    res.status(200).json({
      success: true,
      message: 'Complaint status updated successfully.',
      data: {
        complaint
      }
    });
  } catch (error) {
    next(error);
  }
});

router.patch('/:referenceNumber/assignment', authenticate, authorizeRoles('admin'), (req, res, next) => {
  try {
    complaintParamsSchema.parse(req.params);
    const payload = complaintAssignmentSchema.parse(req.body);
    const complaint = assignComplaint(req.params.referenceNumber, payload, req.user);

    res.status(200).json({
      success: true,
      message: 'Complaint assignment updated successfully.',
      data: {
        complaint
      }
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:referenceNumber', authenticate, (req, res, next) => {
  try {
    complaintParamsSchema.parse(req.params);
    removeComplaint(req.params.referenceNumber, req.user);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
