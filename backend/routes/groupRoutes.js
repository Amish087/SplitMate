import express from "express";
import Group from "../models/groupModel.js";
import Expense from "../models/expenseModel.js";

const router = express.Router();

// ✅ Get all groups
router.get("/", async (req, res) => {
  try {
    const groups = await Group.find();
    res.json(groups);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Create a group
router.post("/", async (req, res) => {
  try {
    const newGroup = new Group(req.body);
    await newGroup.save();
    res.status(201).json(newGroup);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Delete a group + related expenses
router.delete("/:id", async (req, res) => {
  try {
    const groupId = req.params.id;
    await Expense.deleteMany({ groupId });
    const deletedGroup = await Group.findByIdAndDelete(groupId);

    if (!deletedGroup)
      return res.status(404).json({ message: "Group not found" });

    res.json({ message: "Group and its expenses deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
