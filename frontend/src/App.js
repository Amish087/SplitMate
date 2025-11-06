import React, { useState, useEffect } from "react";
import axios from "axios";

function App() {
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [newGroup, setNewGroup] = useState("");
  const [newExpense, setNewExpense] = useState({
    description: "",
    amount: "",
    paidBy: "",
    splitBetween: "",
  });

  // ✅ Fetch groups
  useEffect(() => {
    axios.get("http://localhost:5000/api/groups").then((res) => {
      setGroups(res.data);
    });
  }, []);

  // ✅ Add group
  const handleAddGroup = async () => {
    if (!newGroup.trim()) return;
    const res = await axios.post("http://localhost:5000/api/groups", {
      name: newGroup,
    });
    setGroups([...groups, res.data]);
    setNewGroup("");
  };

  // ✅ Select group
  const handleSelectGroup = async (group) => {
    setSelectedGroup(group);
    const res = await axios.get(
      `http://localhost:5000/api/expenses/${group._id}`
    );
    setExpenses(res.data);
  };

  // ✅ Delete group
  const handleDeleteGroup = async (id) => {
    if (!window.confirm("Are you sure you want to delete this group?")) return;
    await axios.delete(`http://localhost:5000/api/groups/${id}`);
    setGroups(groups.filter((g) => g._id !== id));
    if (selectedGroup && selectedGroup._id === id) {
      setSelectedGroup(null);
      setExpenses([]);
    }
  };

  // ✅ Add expense
  const handleAddExpense = async () => {
    if (!selectedGroup) return;
    const res = await axios.post("http://localhost:5000/api/expenses", {
      ...newExpense,
      groupId: selectedGroup._id,
      splitBetween: newExpense.splitBetween.split(",").map((s) => s.trim()),
    });
    setExpenses([...expenses, res.data]);
    setNewExpense({
      description: "",
      amount: "",
      paidBy: "",
      splitBetween: "",
    });
  };

  // ✅ Delete expense
  const handleDeleteExpense = async (id) => {
    await axios.delete(`http://localhost:5000/api/expenses/${id}`);
    setExpenses(expenses.filter((e) => e._id !== id));
  };

  // ✅ Calculate final balances
  const calculateFinalBalances = () => {
    const balances = {};

    expenses.forEach((e) => {
      const amountPerPerson = e.amount / e.splitBetween.length;

      e.splitBetween.forEach((person) => {
        if (!balances[person]) balances[person] = 0;
        balances[person] -= amountPerPerson;
      });

      if (!balances[e.paidBy]) balances[e.paidBy] = 0;
      balances[e.paidBy] += e.amount;
    });

    const debtors = [];
    const creditors = [];

    for (const [person, amount] of Object.entries(balances)) {
      if (amount < -0.01) debtors.push({ name: person, amount: -amount });
      else if (amount > 0.01) creditors.push({ name: person, amount });
    }

    const transactions = [];
    while (debtors.length && creditors.length) {
      const debtor = debtors[0];
      const creditor = creditors[0];
      const amount = Math.min(debtor.amount, creditor.amount);

      transactions.push({
        from: debtor.name,
        to: creditor.name,
        amount: amount.toFixed(2),
      });

      debtor.amount -= amount;
      creditor.amount -= amount;

      if (debtor.amount < 0.01) debtors.shift();
      if (creditor.amount < 0.01) creditors.shift();
    }

    return transactions;
  };

  const transactions = selectedGroup ? calculateFinalBalances() : [];

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-indigo-50 to-blue-100">
      {/* Sidebar */}
      <aside className="w-80 bg-white shadow-lg border-r border-indigo-100 flex flex-col p-6">
        <h1 className="text-3xl font-bold text-indigo-600 mb-6">💰 SplitMate</h1>
        <h2 className="text-lg font-semibold text-gray-700 mb-2">Groups</h2>
        <div className="flex-1 overflow-y-auto space-y-2 mb-4">
          {groups.map((g) => (
            <div
              key={g._id}
              className={`flex justify-between items-center px-4 py-2 rounded-lg transition ${
                selectedGroup && selectedGroup._id === g._id
                  ? "bg-indigo-500 text-white shadow-md"
                  : "hover:bg-indigo-100 text-gray-700"
              }`}
            >
              <button
                onClick={() => handleSelectGroup(g)}
                className="text-left flex-1 font-medium"
              >
                {g.name}
              </button>
              <button
                onClick={() => handleDeleteGroup(g._id)}
                className="text-red-500 hover:text-red-700 ml-2"
              >
                🗑
              </button>
            </div>
          ))}
        </div>
        <div className="mt-auto">
          <input
            value={newGroup}
            onChange={(e) => setNewGroup(e.target.value)}
            placeholder="New group name"
            className="border p-2 rounded w-full focus:ring-2 focus:ring-indigo-400 outline-none"
          />
          <button
            onClick={handleAddGroup}
            className="mt-3 w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition font-medium"
          >
            ➕ Add Group
          </button>
        </div>
      </aside>

      {/* Main Section */}
      <main className="flex-1 p-10 overflow-y-auto">
        {selectedGroup ? (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold text-gray-800">
                {selectedGroup.name}
              </h2>
              <p className="text-gray-500">Total Expenses: {expenses.length}</p>
            </div>

            <div className="mt-6 bg-white shadow-md rounded-xl p-6">
              <h3 className="text-xl font-semibold mb-4 text-indigo-600">
                💸 Expenses
              </h3>
              {expenses.length === 0 ? (
                <p className="text-gray-500">No expenses yet.</p>
              ) : (
                <div className="space-y-3">
                  {expenses.map((e) => (
                    <div
                      key={e._id}
                      className="flex justify-between items-center bg-indigo-50 border-l-4 border-indigo-500 p-3 rounded-md"
                    >
                      <div>
                        <p className="font-semibold text-gray-700">
                          {e.description}
                        </p>
                        <p className="text-sm text-gray-500">
                          Paid by <b>{e.paidBy}</b>
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-indigo-600 font-medium">
                          ₹{e.amount}
                        </span>
                        <button
                          onClick={() => handleDeleteExpense(e._id)}
                          className="text-red-500 hover:text-red-700 text-sm font-semibold"
                        >
                          ✖ Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add Expense */}
            <div className="mt-8 bg-white shadow-md rounded-xl p-6">
              <h3 className="text-xl font-semibold mb-4 text-green-600">
                ➕ Add Expense
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <input
                  placeholder="Description"
                  value={newExpense.description}
                  onChange={(e) =>
                    setNewExpense({ ...newExpense, description: e.target.value })
                  }
                  className="border p-2 rounded focus:ring-2 focus:ring-green-400 outline-none"
                />
                <input
                  placeholder="Amount"
                  type="number"
                  value={newExpense.amount}
                  onChange={(e) =>
                    setNewExpense({ ...newExpense, amount: e.target.value })
                  }
                  className="border p-2 rounded focus:ring-2 focus:ring-green-400 outline-none"
                />
                <input
                  placeholder="Paid by"
                  value={newExpense.paidBy}
                  onChange={(e) =>
                    setNewExpense({ ...newExpense, paidBy: e.target.value })
                  }
                  className="border p-2 rounded focus:ring-2 focus:ring-green-400 outline-none"
                />
                <input
                  placeholder="Split between (comma separated)"
                  value={newExpense.splitBetween}
                  onChange={(e) =>
                    setNewExpense({
                      ...newExpense,
                      splitBetween: e.target.value,
                    })
                  }
                  className="border p-2 rounded focus:ring-2 focus:ring-green-400 outline-none"
                />
              </div>
              <button
                onClick={handleAddExpense}
                className="mt-4 w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition font-medium"
              >
                Add Expense
              </button>
            </div>

            {/* Final Balances */}
            <div className="mt-8 bg-white shadow-md rounded-xl p-6">
              <h3 className="text-xl font-semibold mb-4 text-purple-600">
                ⚖️ Who Owes Whom
              </h3>
              {transactions.length === 0 ? (
                <p className="text-gray-500">No balances yet.</p>
              ) : (
                <div className="space-y-1">
                  {transactions.map((t, i) => (
                    <p key={i} className="text-gray-700 font-medium">
                      <span className="text-red-500">{t.from}</span> owes{" "}
                      <span className="text-green-600">{t.to}</span> ₹
                      {t.amount}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-600">
            <h2 className="text-2xl font-semibold">Select a group</h2>
            <p className="mt-2 text-gray-500">
              Create or choose a group to view and add expenses
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

