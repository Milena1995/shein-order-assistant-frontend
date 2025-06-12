import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs/promises';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Get order history
router.get('/', async (req, res) => {
  try {
    const ordersFile = join(__dirname, '..', 'data', 'orders.json');
    
    try {
      const ordersData = await fs.readFile(ordersFile, 'utf-8');
      const orders = JSON.parse(ordersData);
      
      res.json({
        success: true,
        orders: orders
      });
      
    } catch (error) {
      // If file doesn't exist or is invalid, return empty array
      console.log('📝 No order history found, returning empty array');
      res.json({
        success: true,
        orders: []
      });
    }
    
  } catch (error) {
    console.error('❌ History route error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve order history',
      message: error.message
    });
  }
});

// Get specific order by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const ordersFile = join(__dirname, '..', 'data', 'orders.json');
    
    const ordersData = await fs.readFile(ordersFile, 'utf-8');
    const orders = JSON.parse(ordersData);
    
    const order = orders.find(o => o.id === id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }
    
    res.json({
      success: true,
      order: order
    });
    
  } catch (error) {
    console.error('❌ History detail route error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve order',
      message: error.message
    });
  }
});

// Delete order by ID
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const ordersFile = join(__dirname, '..', 'data', 'orders.json');
    
    const ordersData = await fs.readFile(ordersFile, 'utf-8');
    const orders = JSON.parse(ordersData);
    
    const orderIndex = orders.findIndex(o => o.id === id);
    
    if (orderIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }
    
    orders.splice(orderIndex, 1);
    await fs.writeFile(ordersFile, JSON.stringify(orders, null, 2));
    
    res.json({
      success: true,
      message: 'Order deleted successfully'
    });
    
  } catch (error) {
    console.error('❌ History delete route error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete order',
      message: error.message
    });
  }
});

export default router;
