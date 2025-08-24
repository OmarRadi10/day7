const fs = require("fs");

/**
 * Load users from JSON file
 */
function loadUsers(dbFile) {
  if (fs.existsSync(dbFile)) {
    const data = fs.readFileSync(dbFile, "utf8");
    return JSON.parse(data);
  }
  return [];
}

/**
 * Load tasks from JSON file
 */
function loadTasks(dbFile) {
  if (fs.existsSync(dbFile)) {
    const data = fs.readFileSync(dbFile, "utf8");
    return JSON.parse(data);
  }
  return [];
}

/**
 * Save tasks to JSON file
 */
function saveTasks(tasks, dbFile) {
  const data = JSON.stringify(tasks, null, 2);
  fs.writeFileSync(dbFile, data, "utf8");
}

/**
 * Save users to JSON file
 */
function saveUsers(users, dbFile) {
  const data = JSON.stringify(users, null, 2);
  fs.writeFileSync(dbFile, data, "utf8");
}

module.exports = {
  loadUsers,
  loadTasks,
  saveTasks,
  saveUsers,
};
