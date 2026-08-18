# Data Recording Examples

## 🔍 What Gets Recorded

### 1. **Page Interactions**
- Page load
- Search queries
- Search focus
- Destination clicks
- Package views
- Theme toggles

### 2. **Booking Data**
```javascript
{
  "id": 1234567890,
  "name": "Sarah Johnson",
  "email": "sarah.j@email.com",
  "phone": "+1-555-123-4567",
  "destination": "Goa",
  "date": "2026-04-15",
  "persons": "2",
  "bookingDate": "3/3/2026, 2:45:30 PM",
  "status": "confirmed"
}
```

### 3. **Wishlist Items**
```javascript
{
  "destination": "Paris, France",
  "addedDate": "3/3/2026, 1:20:15 PM"
}
```

### 4. **User Interactions**
```javascript
{
  "action": "booking_completed",
  "details": "Booking completed: Paris for John Smith",
  "timestamp": "3/3/2026, 3:15:45 PM",
  "timeOnly": "3:15:45 PM"
}
```

## 📊 Interaction Types

### Automatic Tracking
| Event | What Gets Recorded |
|-------|-------------------|
| Page Load | `page_view` - Page title and load time |
| Search | `search_performed` - Search query text |
| Destination Click | `destination_viewed` - Destination name |
| Package View | `package_viewed` - Package name |
| Wishlist Add | `wishlist_added` - Destination name |
| Wishlist Remove | `wishlist_removed` - Destination name |
| Booking Submit | `booking_completed` - Full booking details |
| Theme Toggle | `theme_toggled` - Light or dark mode |
| Data Export | `data_exported` - User exported their data |
| Search Focus | `search_focused` - User clicked search |

## 📥 How to Access Your Data

### Method 1: Use the Dashboard
1. Look for the **📊 Your Data** widget in bottom-right
2. See real-time counts
3. View recent bookings
4. Click "Export Data" to download JSON

### Method 2: Browser Console
```javascript
// Open DevTools (F12)
app.printDataSummary()    // Print all data
app.bookings              // See all bookings
app.wishlist              // See all wishlists
app.interactions          // See all interactions
```

### Method 3: Export & Analyze
```javascript
// Export as JSON file
app.exportData()  // Downloads to your computer

// Then analyze with any JSON viewer
```

## 📈 Sample Data Output

```json
{
  "bookings": [
    {
      "id": 1709472945000,
      "name": "Alice Wonder",
      "email": "alice@example.com",
      "phone": "+1-234-567-8900",
      "destination": "Paris",
      "date": "2026-04-20",
      "persons": "1",
      "bookingDate": "3/3/2026, 2:15:45 PM",
      "status": "confirmed"
    }
  ],
  "wishlist": [
    {
      "destination": "Tokyo, Japan",
      "addedDate": "3/3/2026, 1:30:00 PM"
    },
    {
      "destination": "New York, USA",
      "addedDate": "3/3/2026, 1:32:15 PM"
    }
  ],
  "interactions": [
    {
      "action": "page_view",
      "details": "Page loaded - TravelBug - Your Journey Awaits",
      "timestamp": "3/3/2026, 1:00:00 PM",
      "timeOnly": "1:00:00 PM"
    },
    {
      "action": "search_performed",
      "details": "Searched for: \"paris\"",
      "timestamp": "3/3/2026, 1:05:30 PM",
      "timeOnly": "1:05:30 PM"
    },
    {
      "action": "destination_viewed",
      "details": "Viewed destination: Paris, France",
      "timestamp": "3/3/2026, 1:06:00 PM",
      "timeOnly": "1:06:00 PM"
    },
    {
      "action": "wishlist_added",
      "details": "Added Paris, France to wishlist",
      "timestamp": "3/3/2026, 1:07:15 PM",
      "timeOnly": "1:07:15 PM"
    },
    {
      "action": "booking_completed",
      "details": "Booking completed: Paris for Alice Wonder",
      "timestamp": "3/3/2026, 2:15:45 PM",
      "timeOnly": "2:15:45 PM"
    }
  ],
  "exportDate": "3/3/2026, 3:30:00 PM"
}
```

## 🎯 Using the Data

### Analyze Your Bookings
```javascript
// Find all bookings for a destination
const parisBookings = app.bookings.filter(b => b.destination === 'Paris');

// Count bookings per month
const marchBookings = app.bookings.filter(b => 
  b.bookingDate.includes('3/2026')
);

// Total persons booked
const totalPersons = app.bookings.reduce((sum, b) => 
  sum + parseInt(b.persons), 0
);
```

### Analyze Interactions
```javascript
// Count searches
const searches = app.interactions.filter(i => 
  i.action === 'search_performed'
);

// Get search queries
const queries = searches.map(s => s.details);

// Most viewed destinations
const destViews = app.interactions.filter(i => 
  i.action === 'destination_viewed'
);
```

## 🔐 Data Privacy

✅ **All data stored locally** - Nothing sent to servers
✅ **Under your control** - You can view, export, or delete anytime
✅ **Persistent** - Survives browser refresh
✅ **Portable** - Export and backup anytime

## 📱 Where Data Is Stored

**Browser Local Storage:**
- Maximum size: 5-10MB (per domain)
- Persists even after closing browser
- Survives computer restart
- Can be cleared anytime

**Keys used:**
- `travelBookings`
- `travelWishlist`
- `travelInteractions`
- `theme`

## 🗑️ Clear Your Data

### Option 1: Dashboard Button
- Click "Clear All Data" button
- Confirm deletion
- All data erased

### Option 2: Console
```javascript
app.clearAllData()  // Clears everything
```

### Option 3: Manual
```javascript
localStorage.removeItem('travelBookings');
localStorage.removeItem('travelWishlist');
localStorage.removeItem('travelInteractions');
localStorage.removeItem('theme');
```

## 📊 Dashboard Features

The floating dashboard shows:
- **✓ Bookings**: Total count + recent list
- **❤ Wishlist**: Total count of saved destinations
- **👁 Interactions**: Total number of tracked events

### Dashboard Actions:
- **−** Button: Collapse/expand dashboard
- **📥 Export Data**: Download as JSON file
- **🗑️ Clear All Data**: Delete everything

---

**Pro Tip**: Export your data regularly to keep backups! 📥
