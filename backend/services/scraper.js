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

        // Target the main cart list container
        const cartContainer = document.querySelector(".csl-cart-list");
        if (!cartContainer) {
          console.log("Cart container not found");
          return items;
        }

        // Get all cart items
        const productElements =
          cartContainer.querySelectorAll(".csl-cart-item");

        productElements.forEach((item, index) => {
          try {
            // Get product name from the right-top section
            const nameElement = item.querySelector(
              ".bsc-cart-item-main__right-top a"
            );
            const name = nameElement
              ? nameElement.textContent.trim()
              : `Product ${index + 1}`;

            // Get price from the price section
            let price = "";
            const priceMainElement = item.querySelector(
              ".bsc-cart-item-goods-price__main"
            );
            if (priceMainElement) {
              const salePriceElement = priceMainElement.querySelector(
                ".bsc-cart-item-goods-price__sale-price"
              );
              if (salePriceElement) {
                price = salePriceElement.textContent.trim();
              }
            }

            // Get quantity
            let quantity = 1;
            const quantityInput = item.querySelector(
              'input[type="number"], .bsc-cart-item-goods-quantity__input'
            );
            if (quantityInput) {
              quantity = parseInt(quantityInput.value) || 1;
            }

            // Only add if we have at least a name or price
            if (name || price) {
              items.push({
                name: name,
                price: price || "0",
                quantity: quantity,
                rawPrice: price,
              });
            }
          } catch (error) {
            console.error("Error extracting product:", error);
          }
        });

        // If no products found, try to get total from cart summary
        if (items.length === 0) {
          const totalElement = document.querySelector(
            ".bsc-cart-total__value, .bsc-cart-summary__value"
          );
          if (totalElement && totalElement.textContent.trim()) {
            items.push({
              name: "Cart Total",
              price: totalElement.textContent.trim(),
              quantity: 1,
              rawPrice: totalElement.textContent.trim(),
            });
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
