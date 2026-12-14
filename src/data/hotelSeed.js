import { addDaysISO, calculateHotelRoomGst, todayISO } from '../utils/formatters';

export const ROOM_CATEGORIES = [
  { id: 'CAT-01', name: 'Standard Deluxe', code: 'STD', baseRate: 4500, maxGuests: 2, sizeSqFt: 320, amenities: 'Queen Bed, Rain Shower, Wi-Fi, Tea/Coffee Maker' },
  { id: 'CAT-02', name: 'Executive Club', code: 'EXE', baseRate: 6800, maxGuests: 2, sizeSqFt: 410, amenities: 'King Bed, Club Lounge Access, Work Desk, Espresso Bar' },
  { id: 'CAT-03', name: 'Junior Suite', code: 'JRS', baseRate: 9500, maxGuests: 3, sizeSqFt: 560, amenities: 'Separate Living Area, Bathtub, Balcony, Butler Call' },
  { id: 'CAT-04', name: 'Royal Heritage Suite', code: 'RHS', baseRate: 14500, maxGuests: 4, sizeSqFt: 820, amenities: 'Master Suite, Dining Nook, Jacuzzi, Airport Transfer' },
  { id: 'CAT-05', name: 'Presidential Villa', code: 'PRV', baseRate: 24000, maxGuests: 4, sizeSqFt: 1450, amenities: 'Private Plunge Pool, 24h Butler, Chef Table, Terrace' },
  { id: 'CAT-06', name: 'Accessible Studio', code: 'ACC', baseRate: 4200, maxGuests: 2, sizeSqFt: 360, amenities: 'Step-Free Access, Roll-In Shower, Emergency Pull Cord' },
];

const MENU_BASE = [
  // Starters & Chaat (12)
  ['Truffle Wild Mushroom Bruschetta', 'Starters & Chaat', 480, 145, 'Cold Garde Manger', true],
  ['Murgh Malai Tikka', 'Starters & Chaat', 620, 195, 'Tandoor', false],
  ['Paneer Zafrani Shashlik', 'Starters & Chaat', 520, 155, 'Tandoor', true],
  ['Crispy Lotus Stem Honey Chilli', 'Starters & Chaat', 460, 125, 'Hot Range', true],
  ['Old Delhi Dahi Bhalla Tartlet', 'Starters & Chaat', 390, 95, 'Cold Garde Manger', true],
  ['Ajwaini Amritsari Fish Tikka', 'Starters & Chaat', 740, 250, 'Tandoor', false],
  ['Prawn Tempura Wasabi Mayo', 'Starters & Chaat', 820, 290, 'Hot Range', false],
  ['Galouti Kebab on Ulte Tawe Ka Paratha', 'Starters & Chaat', 790, 270, 'Hot Range', false],
  ['Edamame Truffle Dumpling (4 pcs)', 'Starters & Chaat', 540, 165, 'Hot Range', true],
  ['Mezze Platter with Pita & Hummus', 'Starters & Chaat', 560, 160, 'Cold Garde Manger', true],
  ['Chilli Garlic Chicken Lollipop', 'Starters & Chaat', 590, 185, 'Hot Range', false],
  ['Subz Seekh Kebab', 'Starters & Chaat', 470, 130, 'Tandoor', true],
  // Soups & Salads (10)
  ['Classic French Onion Soup', 'Soups & Salads', 420, 110, 'Hot Range', true],
  ['Roasted Tomato & Basil Veloute', 'Soups & Salads', 380, 95, 'Hot Range', true],
  ['Sweet Corn & Crab Meat Soup', 'Soups & Salads', 490, 160, 'Hot Range', false],
  ['Tom Yum Goong Prawn Soup', 'Soups & Salads', 510, 175, 'Hot Range', false],
  ['Classic Romaine Caesar Salad', 'Soups & Salads', 460, 130, 'Cold Garde Manger', true],
  ['Grilled Chicken Caesar Salad', 'Soups & Salads', 560, 175, 'Cold Garde Manger', false],
  ['Burrata, Heirloom Tomato & Pesto', 'Soups & Salads', 690, 240, 'Cold Garde Manger', true],
  ['Quinoa, Avocado & Citrus Salad', 'Soups & Salads', 530, 170, 'Cold Garde Manger', true],
  ['Mulligatawny Lentil Soup', 'Soups & Salads', 390, 100, 'Hot Range', true],
  ['Watermelon, Feta & Mint Salad', 'Soups & Salads', 450, 135, 'Cold Garde Manger', true],
  // Indian Mains (14)
  ['Old Delhi Butter Chicken', 'Indian Mains', 760, 240, 'Hot Range', false],
  ['Dal Grand Elite (24h Simmered Black Dal)', 'Indian Mains', 580, 145, 'Hot Range', true],
  ['Paneer Lababdar', 'Indian Mains', 620, 185, 'Hot Range', true],
  ['Rajasthani Laal Maas', 'Indian Mains', 890, 310, 'Hot Range', false],
  ['Awadhi Mutton Dum Biryani', 'Indian Mains', 920, 320, 'Hot Range', false],
  ['Subz Zafrani Dum Biryani', 'Indian Mains', 690, 210, 'Hot Range', true],
  ['Goan Prawn Curry with Steamed Rice', 'Indian Mains', 880, 315, 'Hot Range', false],
  ['Kashmiri Rogan Josh', 'Indian Mains', 860, 295, 'Hot Range', false],
  ['Kadai Mushroom & Bell Pepper', 'Indian Mains', 590, 175, 'Hot Range', true],
  ['Palak Paneer Lasooni', 'Indian Mains', 610, 180, 'Hot Range', true],
  ['Butter Naan Basket (2 pcs)', 'Indian Mains', 190, 42, 'Tandoor', true],
  ['Garlic Coriander Naan', 'Indian Mains', 160, 38, 'Tandoor', true],
  ['Flaky Malabar Parotta', 'Indian Mains', 170, 40, 'Tandoor', true],
  ['Jeera Basmati Pulao', 'Indian Mains', 360, 85, 'Hot Range', true],
  // Continental & Grill (12)
  ['Herb-Crusted Norwegian Salmon', 'Continental & Grill', 1350, 520, 'Hot Range', false],
  ['Pan-Seared Chicken Supreme Jus', 'Continental & Grill', 820, 265, 'Hot Range', false],
  ['Wild Mushroom Truffle Risotto', 'Continental & Grill', 780, 250, 'Hot Range', true],
  ['Penne Arrabbiata with Garlic Bread', 'Continental & Grill', 640, 180, 'Hot Range', true],
  ['Spaghetti Carbonara (Smoked Chicken)', 'Continental & Grill', 720, 215, 'Hot Range', false],
  ['Grilled Tenderloin Peppercorn Steak', 'Continental & Grill', 1290, 490, 'Hot Range', false],
  ['Spinach & Ricotta Cannelloni', 'Continental & Grill', 690, 210, 'Hot Range', true],
  ['Classic Fish & Chips Tartar', 'Continental & Grill', 790, 260, 'Hot Range', false],
  ['Grand Club Triple-Decker Sandwich', 'Continental & Grill', 540, 165, 'Cold Garde Manger', false],
  ['Margherita Sourdough Pizza', 'Continental & Grill', 620, 170, 'Hot Range', true],
  ['BBQ Smoked Chicken Pizza', 'Continental & Grill', 740, 225, 'Hot Range', false],
  ['Baked Mac & Four-Cheese Gratin', 'Continental & Grill', 610, 185, 'Hot Range', true],
  // Asian Wok & Dim Sum (10)
  ['Thai Green Curry Veg with Jasmine Rice', 'Asian Wok & Dim Sum', 680, 195, 'Hot Range', true],
  ['Thai Red Curry Prawns', 'Asian Wok & Dim Sum', 890, 310, 'Hot Range', false],
  ['Kung Pao Chicken Cashew', 'Asian Wok & Dim Sum', 720, 220, 'Hot Range', false],
  ['Wok-Tossed Hakka Noodles Veg', 'Asian Wok & Dim Sum', 520, 130, 'Hot Range', true],
  ['Nasi Goreng with Satay Skewers', 'Asian Wok & Dim Sum', 790, 255, 'Hot Range', false],
  ['Crispy Tofu Black Bean Sauce', 'Asian Wok & Dim Sum', 590, 165, 'Hot Range', true],
  ['Prawn Har Gow Dim Sum (5 pcs)', 'Asian Wok & Dim Sum', 690, 240, 'Hot Range', false],
  ['Vegetable Crystal Dumpling', 'Asian Wok & Dim Sum', 540, 160, 'Hot Range', true],
  ['Burnt Garlic Fried Rice', 'Asian Wok & Dim Sum', 490, 120, 'Hot Range', true],
  ['Pad Thai Noodles Chicken', 'Asian Wok & Dim Sum', 690, 210, 'Hot Range', false],
  // Bakery & Desserts (11)
  ['Belgian Valrhona Lava Fondant', 'Bakery & Desserts', 490, 145, 'Bakery', true],
  ['Classic Mascarpone Tiramisu', 'Bakery & Desserts', 520, 165, 'Bakery', true],
  ['New York Baked Blueberry Cheesecake', 'Bakery & Desserts', 480, 150, 'Bakery', true],
  ['Saffron Pistachio Rasmalai', 'Bakery & Desserts', 380, 110, 'Bakery', true],
  ['Warm Gulab Jamun with Vanilla Bean', 'Bakery & Desserts', 340, 95, 'Bakery', true],
  ['Madagascar Vanilla Creme Brulee', 'Bakery & Desserts', 440, 130, 'Bakery', true],
  ['French Butter Croissant Pair', 'Bakery & Desserts', 290, 82, 'Bakery', true],
  ['Opera Gateau Slice', 'Bakery & Desserts', 460, 140, 'Bakery', true],
  ['Artisanal Gelato Trio', 'Bakery & Desserts', 390, 115, 'Bakery', true],
  ['Banoffee Pie Tart', 'Bakery & Desserts', 410, 120, 'Bakery', true],
  ['Royal Shahi Tukda', 'Bakery & Desserts', 390, 115, 'Bakery', true],
  // Mocktails & Beverages (11)
  ['Fresh Alphonso Mango Smoothie', 'Mocktails & Beverages', 320, 88, 'Bar', true],
  ['Virgin Cucumber Mint Cooler', 'Mocktails & Beverages', 280, 62, 'Bar', true],
  ['Signature Berry Hibiscus Fizz', 'Mocktails & Beverages', 340, 85, 'Bar', true],
  ['Classic Cold Brew Tonic', 'Mocktails & Beverages', 290, 72, 'Bar', true],
  ['Artisan Espresso Cappuccino', 'Mocktails & Beverages', 240, 52, 'Bar', true],
  ['Darjeeling First Flush Tea Pot', 'Mocktails & Beverages', 220, 45, 'Bar', true],
  ['Masala Chai Kulhad Service', 'Mocktails & Beverages', 190, 38, 'Bar', true],
  ['Pomegranate Ginger Spritz', 'Mocktails & Beverages', 310, 78, 'Bar', true],
  ['Fresh Valencia Orange Juice', 'Mocktails & Beverages', 290, 90, 'Bar', true],
  ['Sparkling Mineral Water 750ml', 'Mocktails & Beverages', 210, 48, 'Bar', true],
  ['Belgian Hot Chocolate', 'Mocktails & Beverages', 310, 88, 'Bar', true],
];

const INVENTORY_CATEGORIES = [
  { name: 'Fresh Produce & Dairy', count: 22, unitOptions: ['kg', 'L', 'dozen'] },
  { name: 'Meat, Seafood & Poultry', count: 18, unitOptions: ['kg', 'pack'] },
  { name: 'Dry Grocery & Spices', count: 24, unitOptions: ['kg', 'bottle', 'tin'] },
  { name: 'Housekeeping & Guest Amenities', count: 20, unitOptions: ['pcs', 'box', 'L'] },
  { name: 'Beverage & Bar Store', count: 16, unitOptions: ['bottle', 'tin', 'kg'] },
];

const INVENTORY_ITEMS_LIST = [
  // Produce & Dairy (22)
  ['Amul Unsalted Butter', 'kg', 540], ['Heavy Cooking Cream 35%', 'L', 280], ['Fresh Paneer Block', 'kg', 420],
  ['Mascarpone Cheese Imported', 'kg', 1150], ['Parmesan Reggiano Wheel', 'kg', 2400], ['Burrata Mozzarella Fresh', 'kg', 1280],
  ['Vine Ripened Tomatoes', 'kg', 65], ['Red Onions Grade A', 'kg', 48], ['Baby Potatoes', 'kg', 55],
  ['Button Mushrooms Fresh', 'kg', 240], ['Hass Avocados', 'kg', 680], ['Baby Spinach Leaves', 'kg', 160],
  ['Romaine Lettuce Heads', 'kg', 180], ['Fresh Mint & Coriander', 'kg', 120], ['Fresh Alphonso Mango Pulp', 'kg', 340],
  ['Valencia Oranges', 'kg', 175], ['Fresh Lemons', 'kg', 110], ['Farm Fresh Whole Eggs', 'dozen', 96],
  ['Full Cream Milk Pasteurized', 'L', 68], ['Greek Yogurt Strained', 'kg', 290], ['Fresh Garlic Peeled', 'kg', 190],
  ['Fresh Ginger Root', 'kg', 140],
  // Meat, Seafood & Poultry (18)
  ['Chicken Breast Boneless', 'kg', 340], ['Whole Curry Cut Chicken', 'kg', 260], ['Lamb Leg Boneless', 'kg', 860],
  ['Mutton Curry Cut Premium', 'kg', 820], ['Norwegian Salmon Fillet', 'kg', 2150], ['Jumbo Tiger Prawns', 'kg', 1180],
  ['Bhetki Fish Fillet', 'kg', 940], ['Blue Crab Meat Fresh', 'kg', 1350], ['Beef Tenderloin Trim', 'kg', 780],
  ['Smoked Chicken Rashers', 'pack', 420], ['Duck Breast Magret', 'kg', 1420], ['Squid Rings Cleaned', 'kg', 560],
  ['Chicken Drumsticks', 'kg', 290], ['Minced Lamb Keema', 'kg', 840], ['Pomfret Whole Fresh', 'kg', 1050],
  ['Lobster Tail Frozen', 'kg', 2600], ['Chicken Stock Bones', 'kg', 130], ['Smoked Salmon Sliced', 'pack', 980],
  // Dry Grocery & Spices (24)
  ['Aged Basmati Rice 5kg', 'kg', 145], ['Arborio Risotto Rice', 'kg', 420], ['Jasmine Fragrant Rice', 'kg', 230],
  ['Italian Durum Penne', 'kg', 260], ['Refined Pastry Flour (Maida)', 'kg', 52], ['Belgian Dark Chocolate 70%', 'kg', 1380],
  ['Extra Virgin Olive Oil', 'bottle', 980], ['White Truffle Oil', 'bottle', 1850], ['Kashmiri Saffron (Kesar)', 'bottle', 1250],
  ['Whole Black Cardamom', 'kg', 1480], ['Green Cardamom Pods', 'kg', 2200], ['Kashmiri Red Chilli Powder', 'kg', 490],
  ['Black Peppercorns Tellicherry', 'kg', 780], ['Saffron Cashew Paste Base', 'kg', 920], ['Canned San Marzano Tomatoes', 'tin', 340],
  ['Coconut Milk Culinary', 'tin', 195], ['Truffle Paste Jar', 'bottle', 1640], ['Soy Sauce Naturally Brewed', 'bottle', 310],
  ['Madagascar Vanilla Pods', 'bottle', 1900], ['Castor Sugar Fine', 'kg', 68], ['Black Urad Dal Whole', 'kg', 165],
  ['Chickpeas Kabuli', 'kg', 150], ['Roasted Almonds Sliced', 'kg', 980], ['Pistachio Kernels Green', 'kg', 1460],
  // Housekeeping & Amenities (20)
  ['400-TC King Fitted Bed Sheet', 'pcs', 1450], ['Bath Towel Egyptian Cotton', 'pcs', 680], ['Hand Towel White', 'pcs', 240],
  ['Bathrobe Waffle Luxury', 'pcs', 1850], ['Ayurvedic Herbal Shampoo 50ml', 'box', 1800], ['Botanical Shower Gel 50ml', 'box', 1750],
  ['Dental Kit Eco Bamboo', 'box', 1450], ['Shaving Kit Guest', 'box', 1650], ['Bedroom Slippers Terry', 'box', 2100],
  ['Laundry Paper Garment Bags', 'box', 850], ['Multi-Surface Sanitizer', 'L', 320], ['Glass & Mirror Cleaner', 'L', 240],
  ['Carpet Spot Remover', 'L', 490], ['Toilet Bowl Descaler', 'L', 260], ['Room Linen Mist Spray', 'L', 580],
  ['Microfiber Cleaning Cloths', 'box', 720], ['Pillow Protector Quilted', 'pcs', 420], ['Duvet Insert King', 'pcs', 2900],
  ['Tea/Coffee Tray Coasters', 'box', 640], ['Door Hanger DND Signage', 'box', 520],
  // Beverage & Bar Store (16)
  ['Arabica Espresso Coffee Beans', 'kg', 1350], ['Darjeeling First Flush Tea', 'kg', 1650], ['Assam CTC Masala Tea', 'kg', 440],
  ['Monin Hibiscus Syrup', 'bottle', 890], ['Monin Elderflower Syrup', 'bottle', 920], ['Tonic Water Artisan 200ml', 'box', 1440],
  ['Ginger Ale Mixer', 'box', 1200], ['Sparkling Mineral Water 750ml', 'box', 1680], ['Still Spring Water 500ml', 'box', 480],
  ['Cranberry Juice 1L', 'bottle', 210], ['Pineapple Juice 1L', 'bottle', 160], ['Grenadine Syrup', 'bottle', 690],
  ['Club Soda Mixer Cans', 'box', 720], ['Hot Chocolate Powder Valrhona', 'tin', 1420], ['Green Tea Matcha Tin', 'tin', 1180],
  ['Fresh Mint Syrup', 'bottle', 740],
];

const SUPPLIER_SEEDS = [
  ['Sahyadri Fresh Farms Pvt Ltd', 'Fresh Produce & Dairy', 'Ramesh Patil', '+91 98201 11220', 'orders@sahyadrifarms.in', 'Net 15 Days', '27AABCS1122A1Z1'],
  ['Konkan Marine Catch Co.', 'Meat, Seafood & Poultry', 'Francis D\'Souza', '+91 98201 22331', 'dispatch@konkanmarine.in', 'Net 7 Days', '27AABCK2233B1Z4'],
  ['Deccan Gourmet Provisions', 'Dry Grocery & Spices', 'Kavita Jain', '+91 98201 33442', 'supply@deccangourmet.in', 'Net 30 Days', '27AABCD3344C1Z8'],
  ['Royal Looms Hospitality Linen', 'Housekeeping & Guest Amenities', 'Anand Sethi', '+91 98201 44553', 'b2b@royallooms.in', 'Net 30 Days', '27AABCR4455D1Z2'],
  ['Bean & Leaf Roasters India', 'Beverage & Bar Store', 'Siddharth Rao', '+91 98201 55664', 'trade@beanleaf.in', 'Net 15 Days', '27AABCB5566E1Z6'],
  ['Himalayan Dairy Artisans', 'Fresh Produce & Dairy', 'Neha Kapoor', '+91 98201 66775', 'cheese@himalayandairy.in', 'Net 15 Days', '27AABCH6677F1Z9'],
  ['Prime Cuts Cold Chain', 'Meat, Seafood & Poultry', 'Imran Qureshi', '+91 98201 77886', 'coldchain@primecuts.in', 'Net 7 Days', '27AABCP7788G1Z3'],
  ['Malabar Spice Collective', 'Dry Grocery & Spices', 'Arjun Nair', '+91 98201 88997', 'sales@malabarspices.in', 'Net 30 Days', '27AABCM8899H1Z7'],
  ['EcoPure Hotel Amenities', 'Housekeeping & Guest Amenities', 'Meera Iyer', '+91 98201 99008', 'care@ecopurehotel.in', 'Net 30 Days', '27AABCE9900J1Z1'],
  ['Metro Bar & Mixers Distributors', 'Beverage & Bar Store', 'Karan Malhotra', '+91 98202 10119', 'bar@metromixers.in', 'Net 15 Days', '27AABCM1011K1Z5'],
  ['Valrhona & Patisserie Supply', 'Dry Grocery & Spices', 'Claire Moreau', '+91 98202 21220', 'bakery@patisseriesupply.in', 'Net 30 Days', '27AABCV2122L1Z8'],
  ['ChemClean Hospitality Solutions', 'Housekeeping & Guest Amenities', 'Vikram Joshi', '+91 98202 32331', 'chem@chemclean.in', 'Net 30 Days', '27AABCC3233M1Z2'],
  ['Orchard Valley Hydroponics', 'Fresh Produce & Dairy', 'Pooja Menon', '+91 98202 43442', 'greens@orchardvalley.in', 'Net 7 Days', '27AABCO4344N1Z6'],
  ['Continental Pasta & Oils Hub', 'Dry Grocery & Spices', 'Marco Rossi', '+91 98202 54553', 'import@contihub.in', 'Net 30 Days', '27AABCC5455P1Z4'],
  ['AquaPure Bottling Co.', 'Beverage & Bar Store', 'Nikhil Verma', '+91 98202 65664', 'water@aquapure.in', 'Net 15 Days', '27AABCA6566Q1Z9'],
];

const GUEST_NAMES = [
  ['Rohan Singhania', 'rohan.singhania@corp-india.com', '+91 98111 45001', 'Mumbai', 'Passport', 'Z4829104', 'Platinum'],
  ['Ananya Chatterjee', 'ananya.c@fintech.in', '+91 98300 55112', 'Kolkata', 'Aadhaar', '8912-3411-9021', 'Gold'],
  ['Dr. Harishankar Iyer', 'hari.iyer@medcare.org', '+91 98401 67223', 'Chennai', 'Driving License', 'TN01-201900441', 'Silver'],
  ['Elena Rostova', 'elena.r@euroventures.eu', '+44 7700 900123', 'London, UK', 'Passport', 'UK99210482', 'Platinum'],
  ['Kabir Bedi Kapoor', 'kabir@studiok.in', '+91 98200 77889', 'New Delhi', 'Passport', 'P8819201', 'Gold'],
  ['Priyanka Deshpande', 'priyanka.d@infoserve.in', '+91 98220 33411', 'Pune', 'Aadhaar', '4412-9012-7745', 'Standard'],
  ['Kenji Takahashi', 'k.takahashi@tokyo-corp.jp', '+81 90 1234 5678', 'Tokyo, Japan', 'Passport', 'JP77492018', 'Platinum'],
  ['Sunita & Sanjay Mehta', 'sanjay.mehta@textiles.in', '+91 98250 11902', 'Ahmedabad', 'Passport', 'M6619203', 'Gold'],
  ['Marcus Vance', 'mvance@globalconsult.com', '+1 415 555 0198', 'San Francisco', 'Passport', 'US55901234', 'Gold'],
  ['Zoya Merchant', 'zoya.m@fashionweek.in', '+91 98211 99812', 'Mumbai', 'Driving License', 'MH01-202100882', 'Silver'],
  ['Vikramjit Gill', 'vgill@agritech.in', '+91 98140 77661', 'Chandigarh', 'Aadhaar', '7741-5520-1182', 'Standard'],
  ['Nandini Krishnan', 'nandini@cloudworks.io', '+91 98450 88221', 'Bengaluru', 'Passport', 'N2291045', 'Gold'],
];

export function createInitialHotelSandbox(studentId, studentName = 'Trainee Student') {
  const today = todayISO();
  const yesterday = addDaysISO(today, -1);
  const tomorrow = addDaysISO(today, 1);

  // Build 50 rooms across 5 floors (10 per floor)
  const rooms = [];
  for (let floor = 1; floor <= 5; floor++) {
    for (let idx = 1; idx <= 10; idx++) {
      const roomNumber = `${floor}${String(idx).padStart(2, '0')}`;
      let catIdx = 0;
      if (floor === 1 && idx <= 2) catIdx = 5; // Accessible Studio
      else if (floor <= 2) catIdx = 0; // Standard Deluxe
      else if (floor === 3) catIdx = 1; // Executive Club
      else if (floor === 4) catIdx = idx <= 6 ? 1 : 2; // Executive / Junior Suite
      else if (floor === 5) catIdx = idx <= 5 ? 2 : idx <= 8 ? 3 : 4; // Suites & Presidential Villas

      const cat = ROOM_CATEGORIES[catIdx];
      let status = 'Vacant Clean';
      if (floor === 1 && idx <= 3) status = 'Occupied Clean';
      else if (floor === 2 && idx <= 3) status = 'Occupied Clean';
      else if (floor === 3 && idx <= 3) status = 'Occupied Dirty';
      else if (floor === 4 && idx <= 2) status = 'Occupied Clean';
      else if (floor === 5 && idx === 1) status = 'Occupied Clean';
      else if (idx === 9) status = 'Vacant Dirty';
      else if (idx === 10 && floor === 2) status = 'Out of Order';
      else if (idx === 8 && floor <= 3) status = 'Reserved';

      rooms.push({
        id: `RM-${roomNumber}`,
        roomNumber,
        floor,
        categoryId: cat.id,
        categoryName: cat.name,
        rate: cat.baseRate,
        status,
        housekeeper: ['Laxmi Kamble', 'Raju Solanki', 'Savita More', 'Dinesh Pawar'][(floor + idx) % 4],
        linenChanged: status.includes('Clean'),
        minibarChecked: true,
        notes: status === 'Out of Order' ? 'AC Compressor Servicing Scheduled' : '',
        currentReservationId: null,
        currentGuestName: null,
      });
    }
  }

  // 20 Restaurant Tables
  const zones = ['Main Dining Room', 'Main Dining Room', 'Poolside Deck', 'Royal Private Dining', 'Aura Lounge Bar'];
  const tables = Array.from({ length: 20 }, (_, i) => {
    const num = i + 1;
    const capacity = num % 5 === 0 ? 8 : num % 3 === 0 ? 6 : num % 2 === 0 ? 4 : 2;
    const status = num <= 4 ? 'Occupied' : num === 5 || num === 6 ? 'Reserved' : num === 7 ? 'Billing' : 'Available';
    return {
      id: `TBL-${String(num).padStart(2, '0')}`,
      tableNumber: `T-${String(num).padStart(2, '0')}`,
      zone: zones[Math.floor(i / 4)],
      capacity,
      status,
      steward: ['Suresh Nair', 'Anita Gomes', 'Rahul Bisht', 'Deepak Rana'][i % 4],
      guestsSeated: status === 'Occupied' || status === 'Billing' ? Math.min(capacity, 2 + (i % 3)) : 0,
      linkedRoom: num === 2 ? '301' : num === 4 ? '501' : '',
      serviceStep: status === 'Occupied' ? 'Main Course Served' : status === 'Billing' ? 'Check Presented' : 'Mise-en-place Ready',
      currentKotId: null,
    };
  });

  // 80 Menu Items
  const menuItems = MENU_BASE.map((item, idx) => ({
    id: `MNU-${String(idx + 1).padStart(3, '0')}`,
    code: `FB${String(idx + 101)}`,
    name: item[0],
    category: item[1],
    price: item[2],
    standardCost: item[3],
    station: item[4],
    isVeg: item[5],
    gstRate: 5,
    available: true,
  }));

  // 100 Inventory Products
  const inventory = [];
  let itemCursor = 0;
  INVENTORY_CATEGORIES.forEach((cat) => {
    for (let i = 0; i < cat.count; i++) {
      const tuple = INVENTORY_ITEMS_LIST[itemCursor] || [`Hotel Supply Item ${itemCursor + 1}`, 'pcs', 250];
      const stockQty = 12 + ((itemCursor * 7) % 65);
      const parLevel = 15 + ((itemCursor * 3) % 25);
      inventory.push({
        id: `HINV-${String(itemCursor + 1).padStart(3, '0')}`,
        sku: `GEH-${String(itemCursor + 1001)}`,
        name: tuple[0],
        category: cat.name,
        unit: tuple[1],
        unitCost: tuple[2],
        stockQty,
        parLevel,
        reorderQty: parLevel * 2,
        lastUpdated: today,
      });
      itemCursor++;
    }
  });

  // 15 Suppliers
  const suppliers = SUPPLIER_SEEDS.map((s, idx) => ({
    id: `SUP-${String(idx + 1).padStart(2, '0')}`,
    name: s[0],
    category: s[1],
    contactPerson: s[2],
    phone: s[3],
    email: s[4],
    paymentTerms: s[5],
    gstin: s[6],
    rating: (4.3 + (idx % 7) * 0.1).toFixed(1),
  }));

  // Guest Profiles
  const guests = GUEST_NAMES.map((g, idx) => ({
    id: `GST-${String(idx + 1).padStart(3, '0')}`,
    name: g[0],
    email: g[1],
    phone: g[2],
    city: g[3],
    idType: g[4],
    idNumber: g[5],
    vipTier: g[6],
    nationality: g[3].includes('UK') ? 'British' : g[3].includes('Japan') ? 'Japanese' : g[3].includes('Francisco') ? 'American' : 'Indian',
    preferences: idx % 2 === 0 ? 'High floor, Feather-free pillows' : 'Newspaper (Mint), Early morning espresso',
    staysCount: 1 + (idx % 6),
  }));

  // Sample Reservations & link occupied rooms
  const occupiedRooms = rooms.filter((r) => r.status.startsWith('Occupied'));
  const reservations = [];
  const folios = [];
  const invoices = [];

  occupiedRooms.forEach((rm, idx) => {
    const guest = guests[idx % guests.length];
    const resId = `RES-${String(idx + 1).padStart(4, '0')}`;
    const checkInDate = addDaysISO(today, -(1 + (idx % 2)));
    const checkOutDate = addDaysISO(today, 1 + (idx % 3));
    const nights = 2 + (idx % 3);
    const gst = calculateHotelRoomGst(rm.rate);

    rm.currentReservationId = resId;
    rm.currentGuestName = guest.name;

    reservations.push({
      id: resId,
      guestId: guest.id,
      guestName: guest.name,
      guestPhone: guest.phone,
      categoryId: rm.categoryId,
      categoryName: rm.categoryName,
      roomId: rm.id,
      roomNumber: rm.roomNumber,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      adults: 1 + (idx % 2),
      children: idx % 4 === 0 ? 1 : 0,
      source: ['Direct Website', 'Corporate Desk', 'Booking.com', 'MakeMyTrip', 'Travel Agent'][idx % 5],
      mealPlan: ['CP (Room + Breakfast)', 'MAP (Half Board)', 'EP (Room Only)'][idx % 3],
      ratePerNight: rm.rate,
      advancePaid: rm.rate,
      status: 'Checked In',
      specialRequest: guest.preferences,
      grcSigned: true,
    });

    folios.push({
      id: `FOL-${String(idx + 1).padStart(4, '0')}`,
      reservationId: resId,
      roomId: rm.id,
      roomNumber: rm.roomNumber,
      guestId: guest.id,
      guestName: guest.name,
      status: 'Open',
      charges: [
        {
          id: `CHG-${idx}-1`,
          date: checkInDate,
          code: 'RM-TARIFF',
          description: `Room Tariff (${rm.categoryName}) - Night 1`,
          qty: 1,
          rate: rm.rate,
          tax: gst.totalGst,
          total: gst.totalWithGst,
          department: 'Rooms',
        },
        ...(idx % 2 === 0
          ? [
              {
                id: `CHG-${idx}-2`,
                date: today,
                code: 'FB-IRD',
                description: 'In-Room Dining (Breakfast & Coffee Service)',
                qty: 1,
                rate: 840,
                tax: 42,
                total: 882,
                department: 'F&B',
              },
            ]
          : []),
      ],
      payments: [
        {
          id: `FPY-${idx}-1`,
          date: checkInDate,
          mode: 'Credit Card Pre-Auth',
          amount: rm.rate,
          reference: `AUTH-${4100 + idx}`,
        },
      ],
    });
  });

  // Add upcoming Confirmed reservations and Checked-Out samples
  for (let k = 0; k < 4; k++) {
    const guest = guests[(occupiedRooms.length + k) % guests.length];
    const cat = ROOM_CATEGORIES[k % ROOM_CATEGORIES.length];
    reservations.push({
      id: `RES-${String(reservations.length + 1).padStart(4, '0')}`,
      guestId: guest.id,
      guestName: guest.name,
      guestPhone: guest.phone,
      categoryId: cat.id,
      categoryName: cat.name,
      roomId: '',
      roomNumber: '',
      checkIn: k < 2 ? today : tomorrow,
      checkOut: addDaysISO(today, 3),
      adults: 2,
      children: 0,
      source: 'Direct Website',
      mealPlan: 'CP (Room + Breakfast)',
      ratePerNight: cat.baseRate,
      advancePaid: Math.round(cat.baseRate * 0.5),
      status: 'Confirmed',
      specialRequest: 'Airport pickup requested',
      grcSigned: false,
    });
  }

  // Sample Checked-Out Invoices
  invoices.push({
    id: 'INV-SIM-1001',
    type: 'Room Folio Settlement',
    guestName: 'Ananya Chatterjee',
    roomNumber: '204',
    date: yesterday,
    subtotal: 10200,
    taxAmount: 1122,
    discount: 0,
    grandTotal: 11322,
    paymentMode: 'UPI',
    isSimulation: true,
    items: [
      { date: addDaysISO(yesterday, -2), code: 'RM-TARIFF', description: 'Standard Deluxe (2 Nights)', qty: 2, rate: 4500, tax: 1080, total: 10080 },
      { date: yesterday, code: 'LND-01', description: 'Express Laundry Service', qty: 2, rate: 600, tax: 42, total: 1242 },
    ],
  });
  invoices.push({
    id: 'INV-SIM-1002',
    type: 'Restaurant POS Bill',
    guestName: 'Walk-In Table T-08',
    roomNumber: 'T-08',
    date: today,
    subtotal: 2490,
    taxAmount: 124.5,
    discount: 0,
    grandTotal: 2614.5,
    paymentMode: 'Credit Card',
    isSimulation: true,
    items: [
      { date: today, code: 'FB102', description: 'Murgh Malai Tikka', qty: 1, rate: 620, tax: 31, total: 651 },
      { date: today, code: 'FB123', description: 'Old Delhi Butter Chicken', qty: 1, rate: 760, tax: 38, total: 798 },
      { date: today, code: 'FB133', description: 'Garlic Coriander Naan', qty: 2, rate: 160, tax: 16, total: 336 },
      { date: today, code: 'FB167', description: 'Belgian Valrhona Lava Fondant', qty: 1, rate: 490, tax: 24.5, total: 514.5 },
      { date: today, code: 'FB175', description: 'Virgin Cucumber Mint Cooler', qty: 1, rate: 280, tax: 15, total: 295 },
    ],
  });

  // Sample KOTs for KDS
  const kots = [
    {
      id: 'KOT-101',
      tableId: 'TBL-01',
      tableNumber: 'T-01',
      station: 'Hot Range',
      steward: 'Suresh Nair',
      createdAt: new Date(Date.now() - 12 * 60000).toISOString(),
      status: 'Preparing',
      orderType: 'Dine-In',
      items: [
        { menuId: 'MNU-023', name: 'Old Delhi Butter Chicken', qty: 1, notes: 'Mild spice', station: 'Hot Range' },
        { menuId: 'MNU-034', name: 'Garlic Coriander Naan', qty: 2, notes: 'Crisp', station: 'Tandoor' },
      ],
    },
    {
      id: 'KOT-102',
      tableId: 'TBL-02',
      tableNumber: 'T-02 (Rm 301)',
      station: 'Tandoor',
      steward: 'Anita Gomes',
      createdAt: new Date(Date.now() - 5 * 60000).toISOString(),
      status: 'Pending',
      orderType: 'Room Post',
      roomNumber: '301',
      items: [
        { menuId: 'MNU-003', name: 'Paneer Zafrani Shashlik', qty: 1, notes: 'Extra mint chutney', station: 'Tandoor' },
        { menuId: 'MNU-071', name: 'Fresh Alphonso Mango Smoothie', qty: 2, notes: 'No sugar', station: 'Bar' },
      ],
    },
    {
      id: 'KOT-103',
      tableId: 'TBL-03',
      tableNumber: 'T-03',
      station: 'Bakery',
      steward: 'Rahul Bisht',
      createdAt: new Date(Date.now() - 18 * 60000).toISOString(),
      status: 'Ready',
      orderType: 'Dine-In',
      items: [
        { menuId: 'MNU-060', name: 'Belgian Valrhona Lava Fondant', qty: 2, notes: 'Warm with vanilla scoop', station: 'Bakery' },
      ],
    },
  ];

  tables[0].currentKotId = 'KOT-101';
  tables[1].currentKotId = 'KOT-102';
  tables[2].currentKotId = 'KOT-103';

  // Laundry Orders
  const laundryOrders = [
    {
      id: 'LND-201',
      roomNumber: '101',
      guestName: guests[0].name,
      serviceType: 'Express (2-Hr)',
      items: [
        { name: 'Two-Piece Business Suit (Dry Clean)', qty: 1, rate: 550 },
        { name: 'Cotton Formal Shirt (Wash & Press)', qty: 2, rate: 160 },
      ],
      totalAmount: 1087.5, // includes 25% express surcharge
      status: 'Pressing',
      postedToFolio: false,
      receivedDate: today,
    },
    {
      id: 'LND-202',
      roomNumber: '302',
      guestName: guests[7].name,
      serviceType: 'Standard Same-Day',
      items: [
        { name: 'Silk Saree Steam Press', qty: 1, rate: 320 },
        { name: 'Kurta Set Delicate Wash', qty: 1, rate: 260 },
      ],
      totalAmount: 580,
      status: 'Delivered',
      postedToFolio: true,
      receivedDate: yesterday,
    },
  ];

  // Purchase Orders
  const purchaseOrders = [
    {
      id: 'PO-SIM-401',
      supplierId: 'SUP-01',
      supplierName: 'Sahyadri Fresh Farms Pvt Ltd',
      date: today,
      expectedDate: tomorrow,
      status: 'Approved',
      items: [
        { inventoryId: 'HINV-001', name: 'Amul Unsalted Butter', qty: 10, unit: 'kg', unitCost: 540 },
        { inventoryId: 'HINV-007', name: 'Vine Ripened Tomatoes', qty: 40, unit: 'kg', unitCost: 65 },
      ],
      totalCost: 8000,
    },
    {
      id: 'PO-SIM-402',
      supplierId: 'SUP-04',
      supplierName: 'Royal Looms Hospitality Linen',
      date: yesterday,
      expectedDate: today,
      status: 'Received (GRN)',
      items: [
        { inventoryId: 'HINV-065', name: '400-TC King Fitted Bed Sheet', qty: 12, unit: 'pcs', unitCost: 1450 },
      ],
      totalCost: 17400,
    },
  ];

  // Hotel Accounting Ledger
  const accountingEntries = [
    { id: 'HACC-001', date: yesterday, department: 'Rooms', account: 'Room Tariff Revenue', type: 'Credit', amount: 64200, reference: 'Night Audit NA-01', isSimulation: true },
    { id: 'HACC-002', date: yesterday, department: 'F&B', account: 'Main Dining & IRD Sales', type: 'Credit', amount: 28450, reference: 'POS Batch', isSimulation: true },
    { id: 'HACC-003', date: yesterday, department: 'Laundry', account: 'Guest Valet Laundry Revenue', type: 'Credit', amount: 4200, reference: 'LND Summary', isSimulation: true },
    { id: 'HACC-004', date: yesterday, department: 'Stores & Purchase', account: 'Kitchen & Linen Cost', type: 'Debit', amount: 17400, reference: 'PO-SIM-402 GRN', isSimulation: true },
    { id: 'HACC-005', date: today, department: 'Tax Liability', account: 'Simulated Output GST', type: 'Credit', amount: 1246, reference: 'Daily Billing', isSimulation: true },
  ];

  // Complaints
  const complaints = [
    {
      id: 'CMP-301',
      roomNumber: '302',
      guestName: guests[7].name,
      category: 'AC / Engineering',
      severity: 'High',
      description: 'Room thermostat not cooling below 24°C after afternoon housekeeping service.',
      reportedAt: new Date(Date.now() - 45 * 60000).toISOString(),
      status: 'In Progress',
      learnNotes: {
        listen: 'Guest called Front Desk expressing discomfort due to warm room before evening gala.',
        empathize: 'Acknowledged inconvenience sincerely.',
        apologize: 'Issued immediate personal apology from Duty Manager.',
        react: 'Dispatched Chief Engineer within 5 minutes; offered complimentary lounge refreshments.',
        notify: '',
      },
      compensationAmount: 0,
    },
    {
      id: 'CMP-302',
      roomNumber: '201',
      guestName: guests[3].name,
      category: 'F&B Delay',
      severity: 'Medium',
      description: 'In-room dining order took 42 minutes instead of promised 25-minute SLA.',
      reportedAt: new Date(Date.now() - 180 * 60000).toISOString(),
      status: 'Resolved',
      learnNotes: {
        listen: 'Guest noted cold soup arrival.',
        empathize: 'Understood schedule tightness before corporate call.',
        apologize: 'Restaurant Manager apologized and re-fired fresh soup.',
        react: 'Waived soup charge (₹420) and sent complimentary artisanal chocolates.',
        notify: 'Logged in morning briefing & guest satisfaction score recovered to 5/5.',
      },
      compensationAmount: 420,
    },
  ];

  // Hospitality Communications
  const communications = [
    {
      id: 'COM-101',
      date: today,
      channel: 'Guest Pre-Arrival Email',
      recipient: 'Elena Rostova (RM 201)',
      subject: 'Warm Welcome & Seamless Airport Chauffeur Confirmation',
      body: 'Dear Ms. Rostova, We are delighted to welcome you to Grand Elite Training Hotel. Your Platinum preferences (high floor & feather-free pillows) are confirmed.',
      senderRole: 'Front Office Duty Trainee',
      toneScore: 96,
    },
    {
      id: 'COM-102',
      date: today,
      channel: 'Shift Handover Logbook',
      recipient: 'Evening Front Office & Housekeeping Teams',
      subject: 'Morning-to-Afternoon Shift Briefing',
      body: 'VIP arrival for Royal Heritage Suite at 16:00 hrs. Room 302 AC ticket under engineering inspection. All morning check-outs settled cleanly.',
      senderRole: 'Morning Shift Supervisor',
      toneScore: 94,
    },
  ];

  // Cash Register
  const cashRegister = {
    businessDate: today,
    shiftId: 'FO-SHIFT-AM',
    operator: studentName,
    openingFloat: 15000,
    cashReceived: 4800,
    cashPaidOut: 650,
    transactions: [
      { id: 'CSH-01', time: '08:15 AM', description: 'Opening Cashier Bank Float', type: 'Opening', amount: 15000 },
      { id: 'CSH-02', time: '10:40 AM', description: 'POS Cash Bill T-05 (Simulated)', type: 'Inflow', amount: 2800 },
      { id: 'CSH-03', time: '11:30 AM', description: 'Guest Advance Deposit RES-0013', type: 'Inflow', amount: 2000 },
      { id: 'CSH-04', time: '01:15 PM', description: 'Paid-Out: Guest Courier & Stamps', type: 'Outflow', amount: 650 },
    ],
    closed: false,
  };

  // Sample Saved Recipe Costing Cards
  const recipes = [
    {
      id: 'RCP-01',
      dishName: 'Old Delhi Butter Chicken (4 Portions)',
      category: 'Indian Mains',
      portions: 4,
      targetSellingPrice: 760,
      yieldLossPct: 8,
      ingredients: [
        { inventoryId: 'HINV-023', name: 'Chicken Breast Boneless', qty: 0.75, unit: 'kg', unitCost: 340 },
        { inventoryId: 'HINV-001', name: 'Amul Unsalted Butter', qty: 0.25, unit: 'kg', unitCost: 540 },
        { inventoryId: 'HINV-002', name: 'Heavy Cooking Cream 35%', qty: 0.2, unit: 'L', unitCost: 280 },
        { inventoryId: 'HINV-007', name: 'Vine Ripened Tomatoes', qty: 0.8, unit: 'kg', unitCost: 65 },
      ],
      notes: 'Marinate chicken 4h in tandoori spice & hung curd; finish with kasoori methi.',
    },
  ];

  return {
    studentId,
    studentName,
    businessDate: today,
    roomCategories: ROOM_CATEGORIES,
    rooms,
    tables,
    menuItems,
    inventory,
    suppliers,
    guests,
    reservations,
    folios,
    invoices,
    kots,
    laundryOrders,
    purchaseOrders,
    accountingEntries,
    complaints,
    communications,
    cashRegister,
    recipes,
    nightAuditHistory: [
      {
        id: 'NA-001',
        businessDate: yesterday,
        totalRooms: 50,
        occupiedRooms: 12,
        occupancyPct: 24,
        adr: 5350,
        revpar: 1284,
        roomRevenue: 64200,
        fbRevenue: 28450,
        laundryRevenue: 4200,
        totalTax: 11240,
        cashVariance: 0,
        status: 'Completed & Balanced',
        auditedBy: studentName,
      },
    ],
    gstExercisesCompleted: [],
    foodProductionLogs: [
      {
        id: 'FPR-01',
        date: today,
        exerciseTitle: 'Butcher Test & Poultry Yield Exercise',
        dish: 'Chicken Supreme Pan-Seared',
        rawWeightKg: 10,
        usableWeightKg: 7.4,
        yieldPct: 74,
        haccpTempC: 76,
        status: 'Completed',
      },
    ],
    transactions: invoices.map((inv, i) => ({
      id: `HTXN-${i + 1}`,
      date: inv.date,
      type: inv.type,
      reference: inv.id,
      guestOrTable: `${inv.guestName} (${inv.roomNumber})`,
      amount: inv.grandTotal,
      mode: inv.paymentMode,
      isSimulation: true,
    })),
  };
}
