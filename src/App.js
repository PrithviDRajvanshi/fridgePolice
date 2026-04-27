import React, { useState, useEffect } from 'react';
import './App.css';

// Mock users for the prototype
const users = [
  { id: 1, name: 'Roommate A' },
  { id: 2, name: 'Roommate B' },
  { id: 3, name: 'Roommate C' },
];

function App() {
  const [items, setItems] = useState([
    {
      id: 1,
      name: 'Pizza',
      quantity: 25,
      unit: '%',
      ownerId: 1,
      requests: [],
    },
    {
      id: 2,
      name: 'Ketchup',
      quantity: 1,
      unit: 'bottle',
      ownerId: 1,
      requests: [],
    },
    {
      id: 3,
      name: 'Ketchup',
      quantity: 1,
      unit: 'bottle',
      ownerId: 2,
      requests: [],
    },
  ]);
  const [currentUser, setCurrentUser] = useState(1);

  // For scenario 2: check for expired approvals
  useEffect(() => {
    const interval = setInterval(() => {
      setItems(prevItems =>
        prevItems.map(item => ({
          ...item,
          requests: item.requests.map(req => {
            if (req.status === 'approved' && Date.now() - req.timestamp > 24 * 60 * 60 * 1000) { // 24 hours
              return { ...req, status: 'expired' };
            }
            return req;
          })
        }))
      );
    }, 60000); // check every minute
    return () => clearInterval(interval);
  }, []);

  const addItem = (name, quantity, unit) => {
    const newItem = {
      id: Date.now(),
      name,
      quantity: parseFloat(quantity),
      unit,
      ownerId: currentUser,
      requests: [],
    };
    setItems([...items, newItem]);
  };

  const requestPortion = (itemId, amount) => {
    setItems(prevItems =>
      prevItems.map(item => {
        if (item.id === itemId) {
          // Check if enough left: current quantity - approved amounts >= requested
          const approved = item.requests.filter(r => r.status === 'approved').reduce((sum, r) => sum + r.amount, 0);
          const pending = item.requests.filter(r => r.status === 'pending').reduce((sum, r) => sum + r.amount, 0);
          if (approved + pending + amount > item.quantity) {
            alert('Not enough left!');
            return item;
          }
          return {
            ...item,
            requests: [...item.requests, { userId: currentUser, amount: parseFloat(amount), status: 'pending', timestamp: Date.now() }]
          };
        }
        return item;
      })
    );
  };

  const approveRequest = (itemId, reqIndex) => {
    setItems(prevItems =>
      prevItems.map(item => {
        if (item.id === itemId) {
          const req = item.requests[reqIndex];
          if (req.status === 'pending') {
            // Check again if enough
            const approved = item.requests.filter((r, i) => i !== reqIndex && r.status === 'approved').reduce((sum, r) => sum + r.amount, 0);
            if (approved + req.amount > item.quantity) {
              alert('Not enough left!');
              return item;
            }
            item.requests[reqIndex] = { ...req, status: 'approved', timestamp: Date.now() };
          }
          return item;
        }
        return item;
      })
    );
  };

  const consumePortion = (itemId, reqIndex) => {
    setItems(prevItems =>
      prevItems.map(item => {
        if (item.id === itemId) {
          const req = item.requests[reqIndex];
          if (req.status === 'approved') {
            item.requests[reqIndex] = { ...req, status: 'consumed' };
            // Reduce quantity
            item.quantity -= req.amount;
          }
          return item;
        }
        return item;
      })
    );
  };

  const correctInventory = (itemId, newQuantity) => {
    setItems(prevItems =>
      prevItems.map(item =>
        item.id === itemId ? { ...item, quantity: parseFloat(newQuantity) } : item
      )
    );
  };

  return (
    <div className="App">
      <h1>FridgePolice</h1>
      <div>
        <label>Current User: </label>
        <select value={currentUser} onChange={e => setCurrentUser(parseInt(e.target.value))}>
          {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
      </div>
      <h2>Add Item</h2>
      <AddItemForm onAdd={addItem} />
      <h2>Items</h2>
      {items.map(item => (
        <Item
          key={item.id}
          item={item}
          currentUser={currentUser}
          onRequest={requestPortion}
          onApprove={approveRequest}
          onConsume={consumePortion}
          onCorrect={correctInventory}
        />
      ))}
    </div>
  );
}

function AddItemForm({ onAdd }) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('%');

  const handleSubmit = e => {
    e.preventDefault();
    onAdd(name, quantity, unit);
    setName('');
    setQuantity('');
  };

  return (
    <form onSubmit={handleSubmit}>
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Item name" required />
      <input type="number" value={quantity} onChange={e => setQuantity(e.target.value)} placeholder="Quantity" required />
      <input value={unit} onChange={e => setUnit(e.target.value)} placeholder="Unit" />
      <button type="submit">Add</button>
    </form>
  );
}

function Item({ item, currentUser, onRequest, onApprove, onConsume, onCorrect }) {
  const [requestAmount, setRequestAmount] = useState('');
  const [correctAmount, setCorrectAmount] = useState(item.quantity);

  const handleRequest = () => {
    onRequest(item.id, requestAmount);
    setRequestAmount('');
  };

  const handleCorrect = () => {
    onCorrect(item.id, correctAmount);
  };

  return (
    <div className="item">
      <h3>{item.name} (ID: {item.id}) - {item.quantity} {item.unit} - Owner: {users.find(u => u.id === item.ownerId)?.name}</h3>
      <div>
        <input value={requestAmount} onChange={e => setRequestAmount(e.target.value)} placeholder="Amount to request" />
        <button onClick={handleRequest}>Request Portion</button>
      </div>
      <h4>Requests:</h4>
      <ul>
        {item.requests.map((req, index) => (
          <li key={index}>
            {users.find(u => u.id === req.userId)?.name}: {req.amount} {item.unit} - {req.status}
            {req.status === 'pending' && item.ownerId === currentUser && (
              <button onClick={() => onApprove(item.id, index)}>Approve</button>
            )}
            {req.status === 'approved' && req.userId === currentUser && (
              <button onClick={() => onConsume(item.id, index)}>Consume</button>
            )}
          </li>
        ))}
      </ul>
      {item.ownerId === currentUser && (
        <div>
          <h4>Correct Inventory:</h4>
          <input type="number" value={correctAmount} onChange={e => setCorrectAmount(e.target.value)} />
          <button onClick={handleCorrect}>Update Quantity</button>
        </div>
      )}
    </div>
  );
}

export default App;