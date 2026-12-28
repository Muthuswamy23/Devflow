const mongoose = require("mongoose");

const projectMemberSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  role: { type: String, enum: ["MANAGER", "CONTRIBUTOR", "VIEWER"], default: "CONTRIBUTOR", required: true },
}, { _id: false });

const projectSchema = mongoose.Schema({
  name: { type: String, minLength: 3, maxLength: 50, required: true },
  description: { type: String },
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  members: { type: [projectMemberSchema], default: [] },
}, { timestamps: true });

projectSchema.index({ workspace: 1 });
projectSchema.index({ "members.user": 1 });
projectSchema.index({ workspace: 1, "members.user": 1 });

module.exports = mongoose.model("Project", projectSchema);
