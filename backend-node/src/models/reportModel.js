const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    reportId: { type: String, required: true, unique: true },
    location: { type: String, required: true },
    authorityContact: { type: String, required: true },
    measuresTaken: { type: String },
    analysis: { type: Object, required: true },
    timestamp: { type: String, required: true },
    footageRef: { type: String },
  },
  { collection: "accident_reports" }
);

module.exports = mongoose.models.Report || mongoose.model("Report", reportSchema);
