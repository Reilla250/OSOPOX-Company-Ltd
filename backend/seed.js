const db = require("./db");

const sampleExpenses = [
  { title: "Lunch", amount: 15.50, category: "Food", expense_date: "2026-05-15" },
  { title: "Coffee", amount: 5.00, category: "Food", expense_date: "2026-05-14" },
  { title: "Uber", amount: 22.00, category: "Transport", expense_date: "2026-05-13" },
  { title: "Movie tickets", amount: 35.00, category: "Entertainment", expense_date: "2026-05-12" },
  { title: "Gas", amount: 45.00, category: "Transport", expense_date: "2026-05-11" },
  { title: "Groceries", amount: 85.75, category: "Food", expense_date: "2026-05-10" },
  { title: "Gym membership", amount: 50.00, category: "Health", expense_date: "2026-05-09" },
  { title: "Electric bill", amount: 120.00, category: "Utilities", expense_date: "2026-05-08" },
  { title: "Restaurant dinner", amount: 65.50, category: "Food", expense_date: "2026-05-07" },
  { title: "Book", amount: 18.99, category: "Entertainment", expense_date: "2026-05-06" },
  { title: "Train ticket", amount: 30.00, category: "Transport", expense_date: "2026-05-05" },
  { title: "Doctor visit", amount: 100.00, category: "Health", expense_date: "2026-05-04" },
  { title: "Internet", amount: 60.00, category: "Utilities", expense_date: "2026-05-03" },
  { title: "Pizza", amount: 28.00, category: "Food", expense_date: "2026-05-02" },
  { title: "Concert tickets", amount: 95.00, category: "Entertainment", expense_date: "2026-05-01" },
  { title: "Taxi", amount: 18.50, category: "Transport", expense_date: "2026-04-30" },
  { title: "Pharmacy", amount: 35.00, category: "Health", expense_date: "2026-04-29" },
  { title: "Water bill", amount: 40.00, category: "Utilities", expense_date: "2026-04-28" },
  { title: "Brunch", amount: 42.00, category: "Food", expense_date: "2026-04-27" },
  { title: "Video game", amount: 59.99, category: "Entertainment", expense_date: "2026-04-26" },
];

async function seedDatabase() {
  try {
    // First, let's check if the table exists
    const checkTable = await db.query(
      `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'expenses');`
    );

    if (!checkTable.rows[0].exists) {
      console.log("Creating expenses table...");
      await db.query(`
        CREATE TABLE IF NOT EXISTS expenses (
          id SERIAL PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          amount DECIMAL(10, 2) NOT NULL,
          category VARCHAR(100) NOT NULL,
          expense_date DATE NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);
      console.log("Table created successfully");
    }

    // Clear existing data (optional, comment out to keep data)
    // await db.query("TRUNCATE TABLE expenses;");

    // Insert sample expenses
    for (const expense of sampleExpenses) {
      await db.query(
        `INSERT INTO expenses (title, amount, category, expense_date) 
         VALUES ($1, $2, $3, $4)`,
        [expense.title, expense.amount, expense.category, expense.expense_date]
      );
    }

    console.log(`✅ Successfully seeded ${sampleExpenses.length} expenses!`);
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
