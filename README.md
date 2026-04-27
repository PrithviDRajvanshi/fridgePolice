# FridgePolice

A prototype for a roommate food tracking app that handles messy real-world scenarios.

## Getting Started

1. Install dependencies: `npm install`
2. Start the app: `npm start`
3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

- Add food items
- Request portions
- Approve requests
- Consume portions
- Correct inventory
- Handles 4 specific scenarios (see Changes.md)

## Scenarios Handled

1. Prevents double allocation of final portions.
2. Expires unconsumed approved portions.
3. Distinguishes identical items by ID.
4. Allows manual inventory correction.