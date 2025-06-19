import express from "express";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

// Validate security code
router.post("/validate", (req, res) => {
  try {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Code is required"
      });
    }

    const securityCode = process.env.SECURITY_CODE || "1234";
    
    if (code === securityCode) {
      return res.json({
        success: true,
        message: "Authentication successful",
        sessionDuration: 24 * 60 * 60 * 1000 // 24 hours in milliseconds
      });
    } else {
      // Add a small delay to prevent brute force attacks
      setTimeout(() => {
        return res.status(401).json({
          success: false,
          message: "Invalid security code"
        });
      }, 1000);
    }
  } catch (error) {
    console.error("Authentication error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

export default router;
