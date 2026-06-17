# TODO - Municipal Complaint Management System (Project 3: Persistence Phase)

## Step 1: Understand existing backend contract
- [x] Read current Express app, routes, services, store, and config.
- [x] Identify where file-based persistence is used (store.js + dataStore.js).
- [x] Identify existing endpoint behaviors and RBAC expectations.

## Step 2: Add PostgreSQL support
- [x] Add `pg` dependency in backend/package.json

- [x] Add PostgreSQL environment config in backend/src/config.js

- [x] Create DB pool helper (backend/src/db/pool.js)



## Step 3: Create database schema (constraints + indexes)
- [x] Add schema/init SQL (backend/db/schema.sql or backend/src/db/initDb.js)

- [ ] Tables: users, complaints (+ optional reference sequence)
- [ ] Enforce integrity via UNIQUE/NOT NULL/CHECK/FOREIGN KEY
- [ ] Add indexes for common lookups

## Step 4: Repository layer (parameterized queries)
- [ ] Create userRepository.js (create, find by email, find by id)
- [ ] Create complaintRepository.js (CRUD + status update + assignment + search)

## Step 5: Replace services to use repositories
- [ ] Update authService.js to insert/select from DB
- [ ] Update complaintService.js to CRUD via DB and generate reference numbers via DB/sequence

## Step 6: Replace bootstrap/seed behavior
- [ ] Update server/store bootstrapping to initialize/seed into PostgreSQL
- [ ] Remove runtime dependence on JSON store (keep files optional)

## Step 7: Ensure middleware/auth compatibility
- [x] Verify middleware/auth.js attaches req.user consistent with DB model (id/role/email)


## Step 8: Testing
- [ ] Install dependencies (cd backend && npm install)
- [ ] Start backend (npm start)
- [ ] Verify endpoints: register/login/me, create complaint, track complaint, admin status update

