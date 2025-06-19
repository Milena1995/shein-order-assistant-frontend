import express from "express";
import { SheinScraper } from "../services/scraper.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const scraper = new SheinScraper();

  try {
    const { clients, exchange_rate, orderDate, currency } = req.body;

    if (!clients || !Array.isArray(clients)) {
      return res.status(400).json({
        error: "Invalid request: clients array is required",
      });
    }

    if (!exchange_rate || exchange_rate <= 0) {
      return res.status(400).json({
        error: "Invalid request: valid exchange_rate is required",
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
        let total_usd = 0;

        // Scrape each cart link
        for (const cartLink of cartLinks) {
          if (!cartLink.trim()) continue;

          try {
            const products = await scraper.scrapeCart(cartLink.trim());
            allProducts = allProducts.concat(products);

            // Calculate total for this cart
            const cartTotal = scraper.calculateTotal(products);
            total_usd += cartTotal;
          } catch (error) {
            console.error(
              `❌ Failed to scrape cart ${cartLink}:`,
              error.message
            );
            // Continue with other carts even if one fails
          }
        }

        // Convert using global exchange rate
        const rate = parseFloat(exchange_rate);
        const total_mur = Math.round(total_usd * rate);

        // Only handle USD to MUR conversion
        if (currency.from !== "USD" || currency.to !== "MUR") {
          throw new Error("Only USD to MUR conversion is supported");
        }

        results.push({
          client: name,
          email: email,
          success: true,
          data: {
            name,
            email,
            products: allProducts,
            total_usd: total_usd,
            total_mur: total_mur,
            exchange_rate: rate,
            cartCount: cartLinks.filter((link) => link.trim()).length,
            productCount: allProducts.length,
          },
        });

        console.log(
          `✅ Client ${name}: $${total_usd.toFixed(
            2
          )} (${total_mur.toLocaleString()} ${currency.to})`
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
