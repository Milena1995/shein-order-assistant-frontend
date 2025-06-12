import { chromium } from "playwright";

export class SheinScraper {
  constructor() {
    this.browser = null;
  }

  async init() {
    this.browser = await chromium.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
    }
  }

  async scrapeCart(cartUrl) {
    if (!this.browser) {
      await this.init();
    }

    const page = await this.browser.newPage();

    try {
      console.log(`🔍 Scraping cart: ${cartUrl}`);

      // Set viewport for full page screenshot
      await page.setViewportSize({ width: 1920, height: 1080 });

      // Navigate to cart URL
      await page.goto(cartUrl, {
        waitUntil: "networkidle",
        timeout: 30000,
      });

      // Wait for cart items to load
      await page
        .waitForSelector(
          '[data-testid="cart-item"], .cart-item, .product-item',
          {
            timeout: 10000,
          }
        )
        .catch(() => {
          console.log(
            "⚠️ Cart items selector not found, trying alternative selectors..."
          );
        });

      // Take full page screenshot
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const screenshotPath = `screenshots/cart-${timestamp}.png`;

      try {
        await page.screenshot({
          path: screenshotPath,
          fullPage: true,
          type: "png",
        });
        console.log(`📸 Screenshot saved: ${screenshotPath}`);
      } catch (screenshotError) {
        console.log("⚠️ Could not save screenshot:", screenshotError.message);
      }

      // Extract product information
      const products = await page.evaluate(() => {
        const items = [];

        // Try multiple selectors for different Shein cart layouts
        const selectors = [
          '[data-testid="cart-item"]',
          ".cart-item",
          ".product-item",
          ".goods-item",
          '[class*="cart"] [class*="item"]',
        ];

        let productElements = [];
        for (const selector of selectors) {
          productElements = document.querySelectorAll(selector);
          if (productElements.length > 0) break;
        }

        productElements.forEach((item, index) => {
          try {
            // Try to find product name
            const nameSelectors = [
              '[data-testid="product-name"]',
              ".product-name",
              ".goods-name",
              "h3",
              "h4",
              "h5",
              '[class*="name"]',
              '[class*="title"]',
            ];

            let name = "";
            for (const selector of nameSelectors) {
              const nameEl = item.querySelector(selector);
              if (nameEl && nameEl.textContent.trim()) {
                name = nameEl.textContent.trim();
                break;
              }
            }

            // Try to find price
            const priceSelectors = [
              '[data-testid="price"]',
              ".price",
              ".goods-price",
              '[class*="price"]',
              '[class*="cost"]',
            ];

            let price = "";
            for (const selector of priceSelectors) {
              const priceEl = item.querySelector(selector);
              if (priceEl && priceEl.textContent.trim()) {
                price = priceEl.textContent.trim();
                break;
              }
            }

            // Try to find quantity
            const quantitySelectors = [
              '[data-testid="quantity"]',
              ".quantity",
              ".qty",
              'input[type="number"]',
              '[class*="quantity"]',
            ];

            let quantity = "1";
            for (const selector of quantitySelectors) {
              const qtyEl = item.querySelector(selector);
              if (qtyEl) {
                quantity = qtyEl.value || qtyEl.textContent.trim() || "1";
                break;
              }
            }

            if (name || price) {
              items.push({
                name: name || `Product ${index + 1}`,
                price: price || "0",
                quantity: parseInt(quantity) || 1,
                rawPrice: price,
              });
            }
          } catch (error) {
            console.error("Error extracting product:", error);
          }
        });

        // If no products found, try to get total from cart summary
        if (items.length === 0) {
          const totalSelectors = [
            '[data-testid="total"]',
            ".total",
            ".cart-total",
            '[class*="total"]',
          ];

          for (const selector of totalSelectors) {
            const totalEl = document.querySelector(selector);
            if (totalEl && totalEl.textContent.trim()) {
              items.push({
                name: "Cart Total",
                price: totalEl.textContent.trim(),
                quantity: 1,
                rawPrice: totalEl.textContent.trim(),
              });
              break;
            }
          }
        }

        return items;
      });
      console.log({ products });
      console.log(`✅ Found ${products.length} products`);
      return products;
    } catch (error) {
      console.error("❌ Scraping error:", error.message);
      throw new Error(`Failed to scrape cart: ${error.message}`);
    } finally {
      await page.close();
    }
  }

  extractPriceNumber(priceString) {
    if (!priceString) return 0;

    // Remove currency symbols and extract number - focus on USD detection
    const cleaned = priceString
      .replace(/[€£¥₹₽]/g, "") // Remove other currencies but keep $
      .replace(/[^\d.,$]/g, "") // Keep digits, dots, commas, and $
      .replace(/\$/g, "") // Remove $ symbol
      .replace(/,/g, "."); // Convert comma to dot for decimal

    const number = parseFloat(cleaned);

    return isNaN(number) ? 0 : number;
  }

  calculateTotal(products) {
    return products.reduce((total, product) => {
      const price = this.extractPriceNumber(product.price);
      return total + price * product.quantity;
    }, 0);
  }
}
