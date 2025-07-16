import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  ShoppingBag, Crown, Zap, Heart, Palette, Flower2, 
  Trophy, Users, Coins, Gem, Timer, Lightbulb,
  Star, Gift, Sparkles, Target, BookOpen, Smile,
  ShoppingCart
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { ShopItem, UserCurrency } from "@shared/schema";
import { AgentWidget } from "@/components/AgenticAI/AgentWidget";

interface ShopItemDisplayProps {
  item: ShopItem;
  userCurrency: UserCurrency;
  onPurchase: (itemId: number) => void;
  isOwned: boolean;
  isPurchasing: boolean;
}

function InventoryItemDisplay({ item, purchaseDate }: { item: ShopItem, purchaseDate?: string }) {
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'avatar': return Palette;
      case 'booster': return Zap;
      case 'theme': return Sparkles;
      case 'wellness': return Flower2;
      case 'badge': return Trophy;
      case 'social': return Users;
      default: return Gift;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'avatar': return 'purple';
      case 'booster': return 'yellow';
      case 'theme': return 'blue';
      case 'wellness': return 'green';
      case 'badge': return 'orange';
      case 'social': return 'pink';
      default: return 'gray';
    }
  };

  const IconComponent = getCategoryIcon(item.category);
  const color = getCategoryColor(item.category);

  return (
    <Card className="h-full border-2 border-green-200 bg-green-50">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <IconComponent className={`w-5 h-5 mr-2 text-${color}-600`} />
            <Badge variant="outline" className={`bg-${color}-100 text-${color}-700 border-${color}-300`}>
              {item.category}
            </Badge>
          </div>
          <Badge className="bg-green-500 text-white">
            Owned
          </Badge>
        </div>
        <CardTitle className="text-lg">{item.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-600 text-sm mb-4">{item.description}</p>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Original Price:</span>
            <div className="flex items-center">
              {item.currency === 'eduCoins' ? (
                <Coins className="w-4 h-4 text-orange-500 mr-1" />
              ) : (
                <Gem className="w-4 h-4 text-purple-500 mr-1" />
              )}
              <span className="font-semibold">{item.price}</span>
            </div>
          </div>
          
          {purchaseDate && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Purchased:</span>
              <span className="text-gray-700">
                {new Date(purchaseDate).toLocaleDateString()}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function ShopItemDisplay({ item, userCurrency, onPurchase, isOwned, isPurchasing }: ShopItemDisplayProps) {
  const canAfford = item.currency === 'eduCoins' 
    ? (userCurrency.eduCoins || 0) >= item.price 
    : (userCurrency.gems || 0) >= item.price;

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'avatar': return Palette;
      case 'booster': return Zap;
      case 'theme': return Sparkles;
      case 'wellness': return Flower2;
      case 'badge': return Trophy;
      case 'social': return Users;
      default: return Gift;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'avatar': return 'purple';
      case 'booster': return 'yellow';
      case 'theme': return 'blue';
      case 'wellness': return 'green';
      case 'badge': return 'orange';
      case 'social': return 'pink';
      default: return 'gray';
    }
  };

  const getItemTypeIcon = (itemData: any) => {
    if (!itemData) return Gift;
    
    switch (itemData.type) {
      case 'hat': return Crown;
      case 'cape': return Sparkles;
      case 'backpack': return BookOpen;
      case 'hint': return Lightbulb;
      case 'xp_multiplier': return Zap;
      case 'heart_refill': return Heart;
      case 'badge': return Trophy;
      case 'background': return Palette;
      case 'quotes': return Smile;
      case 'animation': return Star;
      case 'shout_out': return Users;
      default: return Gift;
    }
  };

  const IconComponent = getCategoryIcon(item.category);
  const ItemIcon = getItemTypeIcon(item.itemData);
  const color = getCategoryColor(item.category);

  return (
    <Card className={`relative transition-all duration-200 hover:shadow-lg ${
      isOwned ? 'bg-green-50 border-green-200' : canAfford ? 'hover:scale-105' : 'opacity-75'
    }`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg bg-${color}-100 border border-${color}-200`}>
              <ItemIcon className={`w-6 h-6 text-${color}-600`} />
            </div>
            <div className="flex-1">
              <CardTitle className="text-lg font-semibold">{item.name}</CardTitle>
              <Badge variant="outline" className="mt-1">
                <IconComponent className="w-3 h-3 mr-1" />
                {item.category}
              </Badge>
            </div>
          </div>
          {isOwned && (
            <Badge className="bg-green-100 text-green-800 border-green-300">
              Owned
            </Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent>
        <p className="text-gray-600 mb-4 text-sm leading-relaxed">{item.description}</p>
        
        {(item.itemData as any) && typeof item.itemData === 'object' && (
          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <div className="text-xs text-gray-500 mb-1">Item Details</div>
            {'duration' in (item.itemData as Record<string, any>) && (
              <div className="flex items-center text-sm text-gray-700">
                <Timer className="w-3 h-3 mr-1" />
                Duration: {(item.itemData as Record<string, any>).duration}h
              </div>
            )}
            {'uses' in (item.itemData as Record<string, any>) && (
              <div className="flex items-center text-sm text-gray-700">
                <Target className="w-3 h-3 mr-1" />
                Uses: {(item.itemData as Record<string, any>).uses}
              </div>
            )}
            {'multiplier' in (item.itemData as Record<string, any>) && (
              <div className="flex items-center text-sm text-gray-700">
                <Zap className="w-3 h-3 mr-1" />
                {(item.itemData as Record<string, any>).multiplier}x Multiplier
              </div>
            )}
          </div>
        )}
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {item.currency === 'eduCoins' ? (
              <div className="flex items-center">
                <Coins className="w-4 h-4 text-orange-500 mr-1" />
                <span className="font-semibold text-orange-700">{item.price}</span>
              </div>
            ) : (
              <div className="flex items-center">
                <Gem className="w-4 h-4 text-purple-500 mr-1" />
                <span className="font-semibold text-purple-700">{item.price}</span>
              </div>
            )}
          </div>
          
          {!isOwned && (
            <Button
              size="sm"
              disabled={!canAfford || isPurchasing}
              onClick={() => onPurchase(item.id)}
              className={canAfford ? "bg-green-600 hover:bg-green-700" : ""}
            >
              {isPurchasing ? "Purchasing..." : canAfford ? "Buy Now" : "Can't Afford"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function EnhancedItemShop() {
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [purchasingItems, setPurchasingItems] = useState<Set<number>>(new Set());
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: userCurrency, error: currencyError, isLoading: currencyLoading } = useQuery({
    queryKey: ["/api/users/currency"],
    queryFn: async () => {
      const response = await fetch('/api/users/currency');
      if (!response.ok) {
        throw new Error(`Currency API failed: ${response.status}`);
      }
      return response.json();
    }
  });

  const { data: shopItems, isLoading: shopLoading, error: shopError } = useQuery({
    queryKey: ["/api/shop/items", selectedCategory],
    queryFn: async () => {
      if (selectedCategory === 'inventory') return [];
      const url = selectedCategory 
        ? `/api/shop/items?category=${selectedCategory}`
        : '/api/shop/items';
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Shop items API failed: ${response.status}`);
      }
      return response.json();
    },
    enabled: selectedCategory !== 'inventory'
  });

  const { data: userInventory } = useQuery({
    queryKey: ["/api/users/inventory"]
  });

  // Query to get detailed info about owned items
  const { data: ownedItems } = useQuery({
    queryKey: ["/api/shop/owned-items"],
    queryFn: async () => {
      if (!userInventory || !Array.isArray(userInventory) || userInventory.length === 0) return [];
      
      const allItems = await fetch('/api/shop/items').then(res => res.json());
      const ownedItemIds = new Set(userInventory.map((item: any) => item.shopItemId));
      
      return allItems.filter((item: ShopItem) => ownedItemIds.has(item.id))
        .map((item: ShopItem) => {
          const inventoryItem = userInventory.find((inv: any) => inv.shopItemId === item.id);
          return {
            ...item,
            purchaseDate: inventoryItem?.purchaseDate || inventoryItem?.purchasedAt
          };
        });
    },
    enabled: !!userInventory && selectedCategory === 'inventory'
  });

  const purchaseItem = useMutation({
    mutationFn: (itemId: number) => apiRequest("POST", "/api/shop/purchase", { itemId }),
    onMutate: (itemId) => {
      setPurchasingItems(prev => new Set(prev).add(itemId));
    },
    onSuccess: (data, itemId) => {
      setPurchasingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(itemId);
        return newSet;
      });
      
      queryClient.invalidateQueries({ queryKey: ["/api/users/currency"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users/inventory"] });
      
      toast({
        title: "Purchase Successful!",
        description: "Item has been added to your inventory.",
      });
    },
    onError: (error, itemId) => {
      setPurchasingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(itemId);
        return newSet;
      });
      
      toast({
        title: "Purchase Failed",
        description: "You don't have enough currency for this item.",
        variant: "destructive"
      });
    }
  });

  const categories = [
    { id: 'avatar', name: 'Avatar', icon: Palette, description: 'Accessories like hats, outfits, or themed props for students to personalize their app avatar' },
    { id: 'booster', name: 'Booster', icon: Zap, description: 'Temporary perks like Quiz Hint Token or Extra Study Time that aid learning without giving direct answers' },
    { id: 'theme', name: 'Theme', icon: Sparkles, description: 'Curriculum-aligned packs with unique quiz designs, game backgrounds, or AI tutor voices' },
    { id: 'wellness', name: 'Wellness', icon: Flower2, description: 'Exclusive mindfulness exercises, calming dashboard backgrounds, or motivational quotes' },
    { id: 'badge', name: 'Badge', icon: Trophy, description: 'Special badges displayed on profiles for academic or wellness milestones' },
    { id: 'social', name: 'Social', icon: Users, description: 'Tokens for sending anonymous shout-outs or animations in the peer support forum' }
  ];

  const ownedItemIds = new Set(Array.isArray(userInventory) ? userInventory.map((item: any) => item.shopItemId) : []);

  if (currencyLoading || shopLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-blue-500 animate-pulse" />
              <p className="text-lg font-semibold">Loading EduShop...</p>
              {currencyLoading && <p className="text-sm text-gray-500 mt-2">Loading currency...</p>}
              {shopLoading && <p className="text-sm text-gray-500 mt-2">Loading shop items...</p>}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (currencyError || shopError) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-red-500" />
              <p className="text-lg font-semibold text-red-600">Failed to load EduShop</p>
              {currencyError && <p className="text-sm text-red-500 mt-2">Currency error: {currencyError instanceof Error ? currencyError.message : 'Unknown error'}</p>}
              {shopError && <p className="text-sm text-red-500 mt-2">Shop items error: {shopError instanceof Error ? shopError.message : 'Unknown error'}</p>}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!userCurrency) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-yellow-500" />
              <p className="text-lg font-semibold text-yellow-600">No currency data available</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 relative">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            EduShop
            <Badge variant="secondary" className="ml-auto">
              {userCurrency?.coins || 0} Coins
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {/* Currency Display */}
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center">
                <ShoppingBag className="w-6 h-6 mr-2 text-blue-600" />
                EduShop - Your Learning Store
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex space-x-6">
                  <div className="flex items-center bg-orange-100 px-4 py-2 rounded-full">
                    <Coins className="w-5 h-5 text-orange-500 mr-2" />
                    <span className="font-bold text-orange-700">{userCurrency.eduCoins}</span>
                    <span className="text-orange-600 ml-1 text-sm">EduCoins</span>
                  </div>
                  <div className="flex items-center bg-purple-100 px-4 py-2 rounded-full">
                    <Gem className="w-5 h-5 text-purple-500 mr-2" />
                    <span className="font-bold text-purple-700">{userCurrency.gems}</span>
                    <span className="text-purple-600 ml-1 text-sm">Gems</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">Level {userCurrency.level}</div>
                  <div className="text-xs text-gray-500">{userCurrency.streak} day streak</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Category Navigation */}
          <Tabs value={selectedCategory || 'all'} onValueChange={(value) => setSelectedCategory(value === 'all' ? undefined : value)}>
            <TabsList className="grid w-full grid-cols-8">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="avatar">
                <Palette className="w-4 h-4 mr-1" />
                Avatar
              </TabsTrigger>
              <TabsTrigger value="booster">
                <Zap className="w-4 h-4 mr-1" />
                Booster
              </TabsTrigger>
              <TabsTrigger value="theme">
                <Sparkles className="w-4 h-4 mr-1" />
                Theme
              </TabsTrigger>
              <TabsTrigger value="wellness">
                <Flower2 className="w-4 h-4 mr-1" />
                Wellness
              </TabsTrigger>
              <TabsTrigger value="badge">
                <Trophy className="w-4 h-4 mr-1" />
                Badge
              </TabsTrigger>
              <TabsTrigger value="social">
                <Users className="w-4 h-4 mr-1" />
                Social
              </TabsTrigger>
              <TabsTrigger value="inventory">
                <ShoppingBag className="w-4 h-4 mr-1" />
                Inventory
              </TabsTrigger>
              <TabsTrigger value="profile">
                <Users className="w-4 h-4 mr-1" />
                Profile & Cosmetics
              </TabsTrigger>
            </TabsList>

            {/* Category Descriptions */}
            {selectedCategory && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                {(() => {
                  const category = categories.find(c => c.id === selectedCategory);
                  return category ? (
                    <div className="flex items-center">
                      <category.icon className="w-5 h-5 text-blue-600 mr-2" />
                      <div>
                        <h3 className="font-semibold text-blue-800">{category.name}</h3>
                        <p className="text-blue-600 text-sm">{category.description}</p>
                      </div>
                    </div>
                  ) : null;
                })()}
              </div>
            )}

            {/* Items Grid */}
            {selectedCategory === 'inventory' ? (
              <TabsContent value="inventory" className="mt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {!ownedItems || ownedItems.length === 0 ? (
                    <div className="col-span-full text-center py-12">
                      <ShoppingBag className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No items yet</h3>
                      <p className="text-gray-500">
                        Purchase items from other tabs to see them here in your inventory.
                      </p>
                    </div>
                  ) : (
                    ownedItems.map((item: any) => (
                      <InventoryItemDisplay
                        key={item.id}
                        item={item}
                        purchaseDate={item.purchaseDate}
                      />
                    ))
                  )}
                </div>
              </TabsContent>
            ) : (
              <TabsContent value={selectedCategory || 'all'} className="mt-6">
                {shopItems && shopItems.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {shopItems.map((item: ShopItem) => (
                      <ShopItemDisplay
                        key={item.id}
                        item={item}
                        userCurrency={userCurrency}
                        onPurchase={(itemId) => purchaseItem.mutate(itemId)}
                        isOwned={ownedItemIds.has(item.id)}
                        isPurchasing={purchasingItems.has(item.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="p-6 text-center">
                      <Gift className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                      <h3 className="text-lg font-semibold mb-2">No Items Available</h3>
                      <p className="text-gray-600">
                        {selectedCategory 
                          ? `No items in the ${selectedCategory} category right now.`
                          : "The shop is currently being restocked."
                        }
                      </p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            )}

            {/* Profile & Cosmetics Tab Content */}
            <TabsContent value="profile" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="flex flex-col items-center">
                  {/* User Avatar and Equipped Cosmetics */}
                  <div className="mb-4">
                    <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-200 to-purple-200 flex items-center justify-center text-6xl font-bold text-white shadow-lg">
                      {/* Placeholder for avatar, replace with actual avatar logic if available */}
                      <Users className="w-20 h-20 text-blue-500" />
                    </div>
                  </div>
                  <div className="text-center">
                    <h3 className="text-xl font-semibold mb-2">Your Profile</h3>
                    <div className="text-gray-600 mb-2">Level {userCurrency.level} • {userCurrency.streak} day streak</div>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {/* Equipped cosmetics (if any) */}
                      {ownedItems && ownedItems.length > 0 && ownedItems.filter((item: any) => item.category === 'avatar').map((item: any) => (
                        <Badge key={item.id} className="bg-blue-100 text-blue-800 border-blue-300">
                          {item.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-lg font-semibold mb-4">Owned Cosmetics</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {ownedItems && ownedItems.length > 0 ? (
                      ownedItems.filter((item: any) => item.category === 'avatar' || item.category === 'theme').map((item: any) => (
                        <Card key={item.id} className="bg-white border-blue-100">
                          <CardContent className="p-4 flex flex-col items-center">
                            <div className="mb-2">
                              {/* Cosmetic icon */}
                              <Gift className="w-8 h-8 text-blue-400" />
                            </div>
                            <div className="font-semibold text-blue-800 mb-1">{item.name}</div>
                            <div className="text-xs text-gray-500 mb-2">{item.category}</div>
                            <Badge className="bg-green-100 text-green-800 border-green-300">Owned</Badge>
                          </CardContent>
                        </Card>
                      ))
                    ) : (
                      <div className="col-span-full text-center py-8 text-gray-500">No cosmetics owned yet.</div>
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* Earning Tips */}
          <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center text-green-800">
                <Lightbulb className="w-5 h-5 mr-2" />
                How to Earn More Currency
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center">
                  <BookOpen className="w-4 h-4 text-blue-500 mr-2" />
                  <span>Complete lessons: <strong>10-25 EduCoins</strong></span>
                </div>
                <div className="flex items-center">
                  <Target className="w-4 h-4 text-green-500 mr-2" />
                  <span>Perfect quiz scores: <strong>50 EduCoins</strong></span>
                </div>
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-500 mr-2" />
                  <span>Daily streaks: <strong>5-15 Gems</strong></span>
                </div>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      {/* Shop Agent Widget */}
      <AgentWidget 
        type="general"
        icon={<ShoppingCart className="w-5 h-5 text-purple-500" />}
        label="Shop Agent"
      />
    </div>
  );
}