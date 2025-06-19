import express from "express";
import { EmailService } from "../services/emailer.js";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import fs from "fs/promises";

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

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

    // Verify email connection first
    const isConnected = await emailService.verifyConnection();
    if (!isConnected) {
      return res.status(500).json({
        success: false,
        error:
          "Email service not configured properly. Please check your email settings.",
      });
    }

    // Send emails
    const emailResults = await emailService.sendBulkEmails(selectedClients);

    // Save to order history
    try {
      const ordersFile = join(__dirname, "..", "data", "orders.json");
      const existingOrders = JSON.parse(await fs.readFile(ordersFile, "utf-8"));

      const newOrder = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        clients: selectedClients.map((client) => ({
          name: client.name,
          email: client.email,
          totalUsd: client.totalUsd || 0,
          totalEur: client.totalEur || 0,
          totalMur: client.totalMur || 0,
          totalFcfa: client.totalFcfa || 0,
          exchangeRate: client.exchangeRate,
          productCount: client.products?.length || 0,
        })),
        emailResults: emailResults,
      };

      existingOrders.unshift(newOrder); // Add to beginning

      // Keep only last 100 orders
      if (existingOrders.length > 100) {
        existingOrders.splice(100);
      }

      await fs.writeFile(ordersFile, JSON.stringify(existingOrders, null, 2));
      console.log("💾 Order saved to history");
    } catch (error) {
      console.error("⚠️ Failed to save order history:", error.message);
      // Don't fail the request if history saving fails
    }

    const successCount = emailResults.filter((r) => r.success).length;
    const failureCount = emailResults.filter((r) => !r.success).length;

    console.log(
      `📊 Email results: ${successCount} sent, ${failureCount} failed`
    );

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
