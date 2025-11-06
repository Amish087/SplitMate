import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema({
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: "Group" },
  description: String,
  amount: Number,
  paidBy: String,
  splitBetween: [String],
  date: { type: Date, default: Date.now }
});

const Expense = mongoose.model("Expense", expenseSchema);
export default Expense;
