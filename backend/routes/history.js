import express from "express";
import { initializeDatabase, dbOperations } from "../services/database.js";

const router = express.Router();
const db = await initializeDatabase();

router.get("/", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const orders = await dbOperations.getOrders(db, limit);

    res.json({
      success: true,
      count: orders.length,
      orders: orders,
    });
  } catch (error) {
    console.error("❌ History route error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to retrieve order history",
      message: error.message,
    });
  }
});

router.get("/search", async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({
        success: false,
        error: "Search query is required",
      });
    }

    const results = await dbOperations.searchOrders(db, q);
    res.json({
      success: true,
      count: results.length,
      results: results,
    });
  } catch (error) {
    console.error("❌ Search route error:", error);
    res.status(500).json({
      success: false,
      error: "Search failed",
      message: error.message,
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const orders = await dbOperations.getOrderById(db, id);

    if (!orders || orders.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Order not found",
      });
    }

    res.json({
      success: true,
      order: orders,
    });
  } catch (error) {
    console.error("❌ History detail route error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to retrieve order",
      message: error.message,
    });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await dbOperations.deleteOrder(db, id);

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        error: "Order not found",
      });
    }

    res.json({
      success: true,
      message: "Order deleted successfully",
      deletedCount: result.changes,
    });
  } catch (error) {
    console.error("❌ History delete route error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete order",
      message: error.message,
    });
  }
});

export default router;
