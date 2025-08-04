// utils/workspaceUtils.js
const fs = require('fs');
const path = require('path');

const counterFile = path.resolve(__dirname, 'workspaceCounter.json');

function getFormattedDate() {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const monthName = now.toLocaleString('default', { month: 'long' });
  const year = now.getFullYear();
  return `${day} ${monthName} ${year}`;
}

function loadCounter() {
  if (fs.existsSync(counterFile)) {
    return JSON.parse(fs.readFileSync(counterFile, 'utf-8'));
  }
  return {};
}

function saveCounter(counter) {
  fs.writeFileSync(counterFile, JSON.stringify(counter, null, 2));
}

function getWorkspaceSuffix() {
  const date = getFormattedDate();
  const counter = loadCounter();
  counter[date] = (counter[date] || 0) + 1;
  saveCounter(counter);
  return `${date} ${counter[date]}`;
}

module.exports = { getWorkspaceSuffix };
