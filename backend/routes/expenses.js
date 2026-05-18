const express = require("express");
const router = express.Router();
const db = require("../db");

// Helper function to build filter query
const buildFilterQuery = (params) => {
  const { category, startDate, endDate } = params;
  let whereClause = "WHERE 1=1";
  let values = [];
  let index = 1;

  if (category) {
    whereClause += ` AND category = $${index}`;
    values.push(category);
    index++;
  }

  if (startDate) {
    whereClause += ` AND expense_date >= $${index}`;
    values.push(startDate);
    index++;
  }

  if (endDate) {
    whereClause += ` AND expense_date <= $${index}`;
    values.push(endDate);
    index++;
  }

  return { whereClause, values, nextIndex: index };
};

// GET all expenses with pagination and filtering
router.get("/", async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      startDate,
      endDate,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10)); // Max 100 per page
    const offset = (pageNum - 1) * limitNum;

    const { whereClause, values, nextIndex } = buildFilterQuery({
      category,
      startDate,
      endDate,
    });

    // Get paginated results
    let query = `
      SELECT id, title, amount, category, expense_date, created_at
      FROM expenses
      ${whereClause}
      ORDER BY expense_date DESC
      LIMIT $${nextIndex} OFFSET $${nextIndex + 1}
    `;

    const result = await db.query(query, [
      ...values,
      limitNum,
      offset,
    ]);

    // Get total count for pagination
    let countQuery = `SELECT COUNT(*) as total FROM expenses ${whereClause}`;
    const countResult = await db.query(countQuery, values);
    const total = parseInt(countResult.rows[0].total);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      data: result.rows,
      pagination: {
        currentPage: pageNum,
        pageSize: limitNum,
        total,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPreviousPage: pageNum > 1,
      },
    });
  } catch (error) {
    console.error("Error fetching expenses:", error);
    res.status(500).json({ error: "Failed to fetch expenses" });
  }
});

// GET expense categories for filtering
router.get("/categories", async (req, res) => {
  try {
    const result = await db.query(
      `SELECT DISTINCT category FROM expenses ORDER BY category ASC`
    );
    res.json(result.rows.map((row) => row.category));
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

// GET expense statistics
router.get("/stats", async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let query = `
      SELECT 
        category,
        SUM(amount) as total,
        COUNT(*) as count,
        AVG(amount) as average
      FROM expenses
      WHERE 1=1
    `;

    let values = [];
    let index = 1;

    if (startDate) {
      query += ` AND expense_date >= $${index}`;
      values.push(startDate);
      index++;
    }

    if (endDate) {
      query += ` AND expense_date <= $${index}`;
      values.push(endDate);
      index++;
    }

    query += ` GROUP BY category ORDER BY total DESC`;

    const result = await db.query(query, values);
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching statistics:", error);
    res.status(500).json({ error: "Failed to fetch statistics" });
  }
});

// GET daily spending trends
router.get("/trends", async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const daysNum = Math.min(365, Math.max(1, parseInt(days) || 7));

    const result = await db.query(
      `
      SELECT 
        DATE(expense_date) as date,
        SUM(amount) as total,
        COUNT(*) as count
      FROM expenses
      WHERE expense_date >= NOW() - INTERVAL '${daysNum} days'
      GROUP BY DATE(expense_date)
      ORDER BY date DESC
      `,
      []
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching trends:", error);
    res.status(500).json({ error: "Failed to fetch trends" });
  }
});

module.exports = router;