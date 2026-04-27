# FridgePolice Prototype - Changes.md

## What the App Does
FridgePolice is a roommate food tracking app that allows users to log shared food items, request portions, approve usage, and maintain accurate fridge inventory. It handles messy real-world scenarios where multiple users interact with the same items simultaneously or asynchronously.

## How Each Scenario is Handled

### Scenario 1: Preventing Double Allocation of the Final Portion
- When a user requests a portion, the app checks if the total approved + pending + requested amounts exceed the current quantity.
- If it would exceed, the request is denied with an alert.
- This prevents both Roommate B and C from requesting the last 25% pizza if only 25% remains.
- The check happens both on request and on approval to ensure consistency.

### Scenario 2: Handling Approved but Unconsumed Food
- Approved portions have a timestamp and expire after 24 hours if not consumed.
- An interval checks every minute and marks expired approvals as 'expired'.
- Expired portions do not reduce the quantity and can be re-requested or ignored.
- This prevents old approvals from staying active forever and allows fair handling if food spoils.

### Scenario 3: Distinguishing Identical Items
- Each item has a unique ID generated from Date.now(), even if names are the same.
- Items are displayed with their ID to distinguish between two ketchup bottles.
- Requests and operations are tied to the specific item ID.

### Scenario 4: Allowing Inventory Correction
- The owner of the item can update the quantity manually via a "Correct Inventory" section.
- This allows adjusting the app's state when reality differs (e.g., someone ate without recording).
- Only the owner can correct to prevent unauthorized changes.

## Engineering Decisions and Assumptions
- **State Management**: Used React's useState for in-memory state, no database as per guidelines.
- **Users**: Mock users (A, B, C) with a dropdown to switch current user for testing.
- **Quantities**: Assumed numeric, with units like '%' or 'bottle'.
- **Expiration**: 24-hour expiration for approved portions, checked every minute.
- **Validation**: Client-side checks for quantity, but in a real app, server-side validation would be needed.
- **UI**: Simple forms and lists for interaction, focused on logic demonstration.
- **No Auth**: As specified, no authentication; user selection simulates it.

## Implementation Details
- **Data Model**: Items have id, name, quantity, unit, ownerId, requests array with status ('pending', 'approved', 'expired', 'consumed').
- **Logic Flow**: Request -> Pending -> Approve -> Approved -> Consume (reduces quantity) or Expire.
- **Edge Cases**: Prevents over-requesting, handles expiration, unique IDs, manual correction.