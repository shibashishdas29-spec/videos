// Run in Mongo shell: mongosh < setup.js
use("road_sentinel");

db.createCollection("accident_reports");
db.accident_reports.createIndex({ reportId: 1 }, { unique: true });
db.accident_reports.createIndex({ timestamp: -1 });
