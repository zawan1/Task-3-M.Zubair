const { z } = require('zod');

const referenceNumberSchema = z.string().trim().regex(/^CMP-\d{4}-\d{3}$/, 'Reference number must follow CMP-YYYY-NNN');

const authRegisterSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  phone: z.string().trim().regex(/^\d{10}$/),
  password: z.string().min(8).max(72),
  role: z.enum(['citizen', 'admin']).optional()
});

const authLoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1)
});

const complaintCreateSchema = z.object({
  complaintCategory: z.string().trim().min(3).max(80),
  locationAddress: z.string().trim().min(5).max(255),
  landmark: z.string().trim().max(120).optional().or(z.literal('')),
  pincode: z.string().trim().regex(/^\d{6}$/),
  complaintDescription: z.string().trim().min(20).max(300),
  priorityLevel: z.enum(['Low', 'Medium', 'High']),
  photoUrl: z.string().trim().url().optional().or(z.literal(''))
});

const complaintUpdateSchema = z.object({
  complaintCategory: z.string().trim().min(3).max(80).optional(),
  locationAddress: z.string().trim().min(5).max(255).optional(),
  landmark: z.string().trim().max(120).optional().or(z.literal('')),
  pincode: z.string().trim().regex(/^\d{6}$/).optional(),
  complaintDescription: z.string().trim().min(20).max(300).optional(),
  priorityLevel: z.enum(['Low', 'Medium', 'High']).optional()
}).refine((value) => Object.keys(value).length > 0, {
  message: 'At least one field must be provided.'
});

const complaintStatusSchema = z.object({
  status: z.enum(['Pending', 'In-Progress', 'Resolved', 'Rejected'])
});

const complaintQuerySchema = z.object({
  status: z.enum(['Pending', 'In-Progress', 'Resolved', 'Rejected']).optional(),
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10)
});

const complaintParamsSchema = z.object({
  referenceNumber: referenceNumberSchema
});

const complaintAssignmentSchema = z.object({
  assignedOfficerId: z.string().trim().min(1).optional().or(z.literal('')),
  department: z.string().trim().min(2).max(120).optional().or(z.literal(''))
}).strict();

module.exports = {
  authRegisterSchema,
  authLoginSchema,
  complaintCreateSchema,
  complaintUpdateSchema,
  complaintStatusSchema,
  complaintQuerySchema,
  complaintParamsSchema,
  complaintAssignmentSchema,
  referenceNumberSchema
};
