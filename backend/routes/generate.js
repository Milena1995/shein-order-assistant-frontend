import express from "express";
import { SheinScraper } from "../services/scraper.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const scraper = new SheinScraper();

  try {
    const { clients, exchangeRate, orderDate, currency } = req.body;

    if (!clients || !Array.isArray(clients)) {
      return res.status(400).json({
        error: "Invalid request: clients array is required",
      });
    }

    if (!exchangeRate || exchangeRate <= 0) {
      return res.status(400).json({
        error: "Invalid request: valid exchangeRate is required",
      });
    }

    if (!orderDate) {
      return res.status(400).json({
        error: "Invalid request: orderDate is required",
      });
    }

    if (!currency || !currency.from || !currency.to) {
      return res.status(400).json({
        error: "Invalid request: currency object with from/to is required",
      });
    }

    console.log(`🔄 Processing ${clients.length} clients...`);

    const results = [];

    for (const client of clients) {
      try {
        const { name, email, cartLinks } = client;

        if (!name || !email || !cartLinks || !Array.isArray(cartLinks)) {
          results.push({
            client: name || "Unknown",
            success: false,
            error: "Missing required fields: name, email, or cartLinks",
          });
          continue;
        }

        console.log(`📋 Processing client: ${name}`);

        let allProducts = [];
        let totalUsd = 0;

        // Scrape each cart link
        for (const cartLink of cartLinks) {
          if (!cartLink.trim()) continue;

          try {
            const products = await scraper.scrapeCart(cartLink.trim());
            allProducts = allProducts.concat(products);

            // Calculate total for this cart
            const cartTotal = scraper.calculateTotal(products);
            totalUsd += cartTotal;
          } catch (error) {
            console.error(
              `❌ Failed to scrape cart ${cartLink}:`,
              error.message
            );
            // Continue with other carts even if one fails
          }
        }

        // Convert using global exchange rate
        const rate = parseFloat(exchangeRate);
        const totalMur = Math.round(totalUsd * rate);

        // For EUR/FCFA conversion (assuming EUR is the base currency)
        // If the currency is USD to MUR, we need to convert USD to EUR first, then EUR to FCFA
        // For now, we'll use the same rate structure but adapt for different currency pairs
        let totalEur = 0;
        let totalFcfa = 0;

        if (currency.from === "USD" && currency.to === "MUR") {
          // Keep existing logic
          totalEur = totalUsd * 0.85; // Approximate USD to EUR conversion
          totalFcfa = totalEur * rate; // Use the same rate for FCFA conversion
        } else if (currency.from === "EUR" && currency.to === "FCFA") {
          totalEur = totalUsd; // Assuming scraped prices are in EUR
          totalFcfa = totalEur * rate;
        } else {
          // Default fallback
          totalEur = totalUsd * 0.85;
          totalFcfa = totalEur * rate;
        }

        results.push({
          client: name,
          email: email,
          success: true,
          data: {
            name,
            email,
            products: allProducts,
            totalUsd: totalUsd,
            totalEur: Math.round(totalEur * 100) / 100, // Round to 2 decimal places
            totalMur: totalMur,
            totalFcfa: Math.round(totalFcfa),
            exchangeRate: rate,
            cartCount: cartLinks.filter((link) => link.trim()).length,
            productCount: allProducts.length,
          },
        });

        console.log(
          `✅ Client ${name}: $${totalUsd.toFixed(
            2
          )} (${totalMur.toLocaleString()} ${currency.to})`
        );
      } catch (error) {
        console.error(
          `❌ Error processing client ${client.name}:`,
          error.message
        );
        results.push({
          client: client.name || "Unknown",
          success: false,
          error: error.message,
        });
      }
    }

    await scraper.close();

    const successCount = results.filter((r) => r.success).length;
    console.log(
      `🎉 Completed: ${successCount}/${clients.length} clients processed successfully`
    );

    res.json({
      success: true,
      message: `Processed ${successCount}/${clients.length} clients`,
      results: results,
    });
  } catch (error) {
    console.error("❌ Generate route error:", error);
    await scraper.close();

    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    });
  }
});

export default router;
