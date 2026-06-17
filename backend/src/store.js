const { complaintsFile, usersFile } = require('./config');
const { readJsonFile, writeJsonFile } = require('./dataStore');
const { createSeedData } = require('./seed');

let users = readJsonFile(usersFile, []);
let complaints = readJsonFile(complaintsFile, []);
let seedPromise = null;

async function ensureSeeded() {
  if (users.length || complaints.length) {
    return;
  }

  if (!seedPromise) {
    seedPromise = createSeedData();
  }

  const seed = await seedPromise;
  users = seed.users;
  complaints = seed.complaints;
  persist();
}

function persist() {
  writeJsonFile(usersFile, users);
  writeJsonFile(complaintsFile, complaints);
}

function getUsers() {
  return users;
}

function getComplaints() {
  return complaints;
}

function setUsers(nextUsers) {
  users = nextUsers;
  persist();
}

function setComplaints(nextComplaints) {
  complaints = nextComplaints;
  persist();
}

module.exports = {
  ensureSeeded,
  getUsers,
  getComplaints,
  setUsers,
  setComplaints
};
