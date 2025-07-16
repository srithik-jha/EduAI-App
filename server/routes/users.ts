import express from 'express';
import { storage } from '../storage';

const router = express.Router();

// Mock user currency data
const userCurrency = {
  eduCoins: 500,
  gems: 25,
  level: 7,
  streak: 12
};

// Mock user inventory
const userInventory = [
  {
    id: 1,
    shopItemId: 1,
    purchaseDate: "2024-01-15T10:30:00Z"
  },
  {
    id: 2,
    shopItemId: 3,
    purchaseDate: "2024-01-10T14:20:00Z"
  }
];

// Get user currency
router.get('/currency', (req, res) => {
  try {
    res.json(userCurrency);
  } catch (error) {
    console.error('Error fetching user currency:', error);
    res.status(500).json({ error: 'Failed to fetch user currency' });
  }
});

// Get user inventory
router.get('/inventory', (req, res) => {
  try {
    res.json(userInventory);
  } catch (error) {
    console.error('Error fetching user inventory:', error);
    res.status(500).json({ error: 'Failed to fetch user inventory' });
  }
});

// Update user currency
router.put('/currency', (req, res) => {
  try {
    const { eduCoins, gems, level, streak } = req.body;
    
    if (eduCoins !== undefined) userCurrency.eduCoins = eduCoins;
    if (gems !== undefined) userCurrency.gems = gems;
    if (level !== undefined) userCurrency.level = level;
    if (streak !== undefined) userCurrency.streak = streak;
    
    res.json({ success: true, currency: userCurrency });
  } catch (error) {
    console.error('Error updating user currency:', error);
    res.status(500).json({ error: 'Failed to update user currency' });
  }
});

// Add item to inventory
router.post('/inventory', (req, res) => {
  try {
    const { shopItemId } = req.body;
    
    const newItem = {
      id: userInventory.length + 1,
      shopItemId,
      purchaseDate: new Date().toISOString()
    };
    
    userInventory.push(newItem);
    
    res.json({ success: true, inventory: userInventory });
  } catch (error) {
    console.error('Error adding item to inventory:', error);
    res.status(500).json({ error: 'Failed to add item to inventory' });
  }
});

// Add endpoint to get user by username
router.get('/by-username/:username', async (req, res) => {
  try {
    const { username } = req.params;
    const user = await storage.getUserByUsername(username);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const { password, ...publicUser } = user;
    res.json(publicUser);
  } catch (error) {
    console.error('Error fetching user by username:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

export default router; 