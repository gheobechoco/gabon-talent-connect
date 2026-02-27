const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

// In-memory store for stub
const portecvs = {};
const drafts = {}; // keyed by student_id or draft id

// Middleware to parse simple headers for role/user (stub auth)
const roleMiddleware = (req, res, next) => {
  const role = req.header('x-user-role') || 'anonymous';
  const userId = req.header('x-user-id') || null;
  req.user = { role, id: userId };
  next();
};

router.use(roleMiddleware);

// Create a Portecv (student only)
router.post('/', (req, res) => {
  const user = req.user;
  if (user.role !== 'student') {
    return res.status(403).json({ error: 'Only students can create a Portecv (stub)' });
  }

  const id = uuidv4();
  const { sections = {}, visibility = 'private', student_id, school_id } = req.body;

  // Ensure student_id matches header or fall back
  const ownerId = student_id || user.id;

  const record = {
    id,
    student_id: ownerId,
    school_id: school_id || null,
    sections,
    visibility,
    created_at: new Date().toISOString(),
  };

  portecvs[id] = record;

  return res.status(201).json({ id, record });
});

// Save or update a draft (PUT)
router.put('/draft', (req, res) => {
  const user = req.user;
  const body = req.body || {};
  // If client sends an id, use it; otherwise generate one
  const draftId = body.id || uuidv4();

  // Allow anonymous drafts: prefer header user id, then body.student_id, otherwise null
  const ownerId = user.id || body.student_id || null;

  const record = {
    id: draftId,
    student_id: ownerId,
    school_id: body.school_id || null,
    sections: body.sections || {},
    visibility: body.visibility || 'private',
    updated_at: new Date().toISOString(),
    anonymous: user.role === 'anonymous' && !ownerId,
  };

  // Store draft by draft id
  drafts[draftId] = record;
  // Also allow lookup by student id when present
  if (record.student_id) drafts[record.student_id] = record;

  return res.json({ id: draftId, record });
});

// Get latest draft by student id
router.get('/draft/:studentId', (req, res) => {
  const studentId = req.params.studentId;
  const record = drafts[studentId] || null;
  if (!record) return res.status(404).json({ error: 'Draft not found' });
  return res.json({ record });
});

// Get a Portecv by id with simple access rules
router.get('/:id', (req, res) => {
  const user = req.user;
  const id = req.params.id;

  const record = portecvs[id];
  if (!record) return res.status(404).json({ error: 'Portecv not found' });

  // Owner: full access
  if (user.role === 'student' && user.id && user.id === record.student_id) {
    return res.json({ access: 'owner', record });
  }

  // School: if same school_id grant full access
  if (user.role === 'school' && user.id && record.school_id && user.id === record.school_id) {
    return res.json({ access: 'school', record });
  }

  // Recruiter or public: limited access depending on visibility
  if (record.visibility === 'public') {
    return res.json({ access: 'public', record });
  }

  // School_only visibility: only school or owner
  if (record.visibility === 'school_only') {
    return res.status(403).json({ error: 'Restricted to school members' });
  }

  return res.status(403).json({ error: 'Access denied' });
});

module.exports = router;
