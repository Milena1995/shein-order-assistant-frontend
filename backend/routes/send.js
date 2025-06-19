import express from "express";
import { EmailService } from "../services/emailer.js";
import { initializeDatabase, dbOperations } from "../services/database.js";

const router = express.Router();
const db = await initializeDatabase();

router.post("/", async (req, res) => {
  try {
    const { selectedClients } = req.body;

    if (!selectedClients || !Array.isArray(selectedClients)) {
      return res.status(400).json({
        error: "Invalid request: selectedClients array is required",
      });
    }

    console.log(`📧 Sending emails to ${selectedClients.length} clients...`);

    const emailService = new EmailService();
    const isConnected = await emailService.verifyConnection();
    if (!isConnected) {
      return res.status(500).json({
        success: false,
        error: "Email service not configured properly",
      });
    }

    const emailResults = await emailService.sendBulkEmails(selectedClients);

    // Save to database
    try {
      const newOrder = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        clients: selectedClients.map((client) => ({
          name: client.name,
          email: client.email,
          total_usd: client.total_usd || 0,
          total_mur: client.total_mur || 0,
          exchange_rate: client.exchange_rate,
          productCount: client.products?.length || 0,
        })),
        emailResults: emailResults,
      };

      await dbOperations.addOrder(db, newOrder);
      console.log("💾 Order saved to database");
    } catch (error) {
      console.error("⚠️ Failed to save order to database:", error.message);
    }

    const successCount = emailResults.filter((r) => r.success).length;
    const failureCount = emailResults.filter((r) => !r.success).length;

    res.json({
      success: true,
      message: `Emails sent: ${successCount} successful, ${failureCount} failed`,
      results: emailResults,
      summary: {
        total: emailResults.length,
        successful: successCount,
        failed: failureCount,
      },
    });
  } catch (error) {
    console.error("❌ Send route error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    });
  }
});

export default router;
