const { pool } = require('../db/pool');

function mapComplaintRow(row) {
  if (!row) return null;
  return {
    id: row.complaint_id,
    referenceNumber: row.reference_number,
    citizenId: row.citizen_id,
    complaintCategory: row.complaint_category,
    locationAddress: row.location_address,
    landmark: row.landmark,
    pincode: row.pincode,
    complaintDescription: row.complaint_description,
    priorityLevel: row.priority_level,
    status: row.status,
    department: row.department,
    assignedOfficerId: row.assigned_officer_id,
    photoUrl: row.photo_url,
    timeline: row.timeline || [],
    submittedAt: row.submitted_at,
    updatedAt: row.updated_at
  };
}

async function generateReferenceNumber(client) {
  // CMP-<year>-<seq padded>
  // Use a dedicated sequence for absolute uniqueness.
  // We also ensure correct year prefix.
  const year = new Date().getFullYear();
  const { rows } = await client.query('SELECT nextval($1) AS n', ['complaint_reference_seq']);
  const seq = rows[0].n;
  return `CMP-${year}-${String(seq).padStart(3, '0')}`;
}

async function createComplaint({ citizenId, complaintCategory, locationAddress, landmark, pincode, complaintDescription, priorityLevel, photoUrl, department }, clientTx) {
  const client = clientTx || pool;
  const now = new Date().toISOString();

  const ref = await (clientTx ? generateReferenceNumber(clientTx) : generateReferenceNumber(pool));

  const { rows } = await client.query(
    `INSERT INTO complaints (
      reference_number,
      citizen_id,
      complaint_category,
      location_address,
      landmark,
      pincode,
      complaint_description,
      priority_level,
      status,
      department,
      assigned_officer_id,
      photo_url,
      timeline,
      submitted_at,
      updated_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'Pending',$9,NULL,$10,$11,$12,$13)
     RETURNING *`,
    [ref, citizenId, complaintCategory, locationAddress, landmark || '', pincode, complaintDescription, priorityLevel, department, photoUrl || '', JSON.stringify([{ action: 'submitted', actorName: null, note: 'Complaint submitted.' , at: now }]), now, now]
  );

  return mapComplaintRow(rows[0]);
}

async function getComplaintByReference(referenceNumber) {
  const { rows } = await pool.query('SELECT * FROM complaints WHERE reference_number = $1', [referenceNumber]);
  return mapComplaintRow(rows[0]);
}

async function deleteComplaint(referenceNumber, citizenIdOrAdminAllowed = null, allowedAdmin = false) {
  // Ownership/admin checks are handled at service level.
  const { rowCount } = await pool.query('DELETE FROM complaints WHERE reference_number = $1', [referenceNumber]);
  return rowCount;
}

async function updateComplaint(referenceNumber, { complaintCategory, locationAddress, landmark, pincode, complaintDescription, priorityLevel, department }, timelineAppendEntry) {
  const now = new Date().toISOString();

  const existing = await getComplaintByReference(referenceNumber);
  if (!existing) {
    return null;
  }

  const nextTimeline = [...(existing.timeline || []), timelineAppendEntry];

  const { rows } = await pool.query(
    `UPDATE complaints
     SET complaint_category = $1,
         location_address = $2,
         landmark = $3,
         pincode = $4,
         complaint_description = $5,
         priority_level = $6,
         department = $7,
         timeline = $8::jsonb,
         updated_at = $9
     WHERE reference_number = $10
     RETURNING *`,
    [complaintCategory, locationAddress, landmark || '', pincode, complaintDescription, priorityLevel, department, JSON.stringify(nextTimeline), now, referenceNumber]
  );

  return mapComplaintRow(rows[0]);
}

async function updateComplaintStatus(referenceNumber, status, timelineAppendEntry) {
  const now = new Date().toISOString();
  const existing = await getComplaintByReference(referenceNumber);
  if (!existing) return null;

  const nextTimeline = [...(existing.timeline || []), timelineAppendEntry];

  const { rows } = await pool.query(
    `UPDATE complaints
     SET status = $1,
         timeline = $2::jsonb,
         updated_at = $3
     WHERE reference_number = $4
     RETURNING *`,
    [status, JSON.stringify(nextTimeline), now, referenceNumber]
  );

  return mapComplaintRow(rows[0]);
}

async function updateAssignment(referenceNumber, assignedOfficerId, department, timelineAppendEntry) {
  const now = new Date().toISOString();
  const existing = await getComplaintByReference(referenceNumber);
  if (!existing) return null;

  const nextTimeline = [...(existing.timeline || []), timelineAppendEntry];

  const { rows } = await pool.query(
    `UPDATE complaints
     SET assigned_officer_id = $1,
         department = $2,
         timeline = $3::jsonb,
         updated_at = $4
     WHERE reference_number = $5
     RETURNING *`,
    [assignedOfficerId || null, department, JSON.stringify(nextTimeline), now, referenceNumber]
  );

  return mapComplaintRow(rows[0]);
}

async function listComplaints({ status, citizenId, search }) {
  const params = [];
  const where = [];

  if (status) {
    params.push(status);
    where.push(`status = $${params.length}`);
  }

  if (citizenId) {
    params.push(citizenId);
    where.push(`citizen_id = $${params.length}`);
  }

  if (search) {
    params.push(`%${String(search).toLowerCase()}%`);
    where.push(`(
      LOWER(reference_number) LIKE $${params.length} OR
      LOWER(complaint_category) LIKE $${params.length} OR
      LOWER(location_address) LIKE $${params.length} OR
      LOWER(complaint_description) LIKE $${params.length} OR
      LOWER(status) LIKE $${params.length} OR
      LOWER(department) LIKE $${params.length}
    )`);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const { rows } = await pool.query(
    `SELECT * FROM complaints ${whereSql} ORDER BY submitted_at DESC`,
    params
  );

  return rows.map(mapComplaintRow);
}

module.exports = {
  createComplaint,
  getComplaintByReference,
  deleteComplaint,
  updateComplaint,
  updateComplaintStatus,
  updateAssignment,
  listComplaints
};

