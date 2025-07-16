const express = require('express');
const router = express.Router();

// Mock shop items data
const shopItems = [
  {
    id: 1,
    name: "Study Booster",
    description: "Get 2x XP for 1 hour of studying",
    price: 50,
    currency: "eduCoins",
    category: "booster",
    itemData: {
      type: "xp_multiplier",
      multiplier: 2,
      duration: 1
    }
  },
  {
    id: 2,
    name: "Hint Token",
    description: "Get a hint for any quiz question",
    price: 25,
    currency: "eduCoins",
    category: "booster",
    itemData: {
      type: "hint",
      uses: 1
    }
  },
  {
    id: 3,
    name: "Cool Hat",
    description: "A stylish hat for your avatar",
    price: 100,
    currency: "eduCoins",
    category: "avatar",
    itemData: {
      type: "hat",
      style: "cool"
    }
  },
  {
    id: 4,
    name: "Wellness Background",
    description: "A calming background for your dashboard",
    price: 75,
    currency: "eduCoins",
    category: "wellness",
    itemData: {
      type: "background",
      theme: "calming"
    }
  },
  {
    id: 5,
    name: "Math Master Badge",
    description: "Show off your math skills",
    price: 200,
    currency: "eduCoins",
    category: "badge",
    itemData: {
      type: "badge",
      achievement: "math_master"
    }
  },
  {
    id: 6,
    name: "Shout Out Token",
    description: "Send an anonymous shout out to a classmate",
    price: 30,
    currency: "eduCoins",
    category: "social",
    itemData: {
      type: "shout_out",
      uses: 1
    }
  },
  {
    id: 7,
    name: "Premium Theme",
    description: "A beautiful premium theme for your learning experience",
    price: 150,
    currency: "gems",
    category: "theme",
    itemData: {
      type: "theme",
      premium: true
    }
  },
  {
    id: 8,
    name: "Heart Refill",
    description: "Restore your wellness hearts",
    price: 40,
    currency: "eduCoins",
    category: "wellness",
    itemData: {
      type: "heart_refill",
      hearts: 3
    }
  }
];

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

// Get all shop items
router.get('/items', (req, res) => {
  try {
    const { category } = req.query;
    
    let items = shopItems;
    if (category && category !== 'all') {
      items = shopItems.filter(item => item.category === category);
    }
    
    res.json(items);
  } catch (error) {
    console.error('Error fetching shop items:', error);
    res.status(500).json({ error: 'Failed to fetch shop items' });
  }
});

// Get owned items
router.get('/owned-items', (req, res) => {
  try {
    const ownedItems = shopItems.filter(item => 
      userInventory.some(inv => inv.shopItemId === item.id)
    ).map(item => {
      const inventoryItem = userInventory.find(inv => inv.shopItemId === item.id);
      return {
        ...item,
        purchaseDate: inventoryItem?.purchaseDate
      };
    });
    
    res.json(ownedItems);
  } catch (error) {
    console.error('Error fetching owned items:', error);
    res.status(500).json({ error: 'Failed to fetch owned items' });
  }
});

// Purchase an item
router.post('/purchase', (req, res) => {
  try {
    const { itemId } = req.body;
    
    const item = shopItems.find(i => i.id === itemId);
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    // Check if user can afford the item
    if (item.currency === 'eduCoins' && userCurrency.eduCoins < item.price) {
      return res.status(400).json({ error: 'Insufficient EduCoins' });
    }
    
    if (item.currency === 'gems' && userCurrency.gems < item.price) {
      return res.status(400).json({ error: 'Insufficient Gems' });
    }
    
    // Check if user already owns the item
    const alreadyOwned = userInventory.some(inv => inv.shopItemId === itemId);
    if (alreadyOwned) {
      return res.status(400).json({ error: 'Item already owned' });
    }
    
    // Deduct currency
    if (item.currency === 'eduCoins') {
      userCurrency.eduCoins -= item.price;
    } else {
      userCurrency.gems -= item.price;
    }
    
    // Add to inventory
    userInventory.push({
      id: userInventory.length + 1,
      shopItemId: itemId,
      purchaseDate: new Date().toISOString()
    });
    
    res.json({ 
      success: true, 
      message: 'Item purchased successfully',
      newBalance: userCurrency
    });
  } catch (error) {
    console.error('Error purchasing item:', error);
    res.status(500).json({ error: 'Failed to purchase item' });
  }
});

module.exports = router; 