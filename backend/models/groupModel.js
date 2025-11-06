import mongoose from "mongoose";

const groupSchema = new mongoose.Schema({
  name: { type: String, required: true },
  members: [{ name: String, email: String }]
});

const Group = mongoose.model("Group", groupSchema);
export default Group;
