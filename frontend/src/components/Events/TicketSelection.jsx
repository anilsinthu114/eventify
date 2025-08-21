import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import ticketService from '../../services/tickets';

const boxStyle = {
  padding: '16px',
  border: '1px solid #ddd',
  borderRadius: '8px',
  maxWidth: '400px',
  margin: '0 auto',
  background: '#fff',
};

const labelStyle = {
  display: 'block',
  marginBottom: '8px',
  fontWeight: 'bold',
};

const selectStyle = {
  width: '100%',
  padding: '8px',
  marginBottom: '16px',
  borderRadius: '4px',
  border: '1px solid #ccc',
  fontSize: '16px',
};

const inputStyle = {
  width: '100%',
  padding: '8px',
  marginBottom: '16px',
  borderRadius: '4px',
  border: '1px solid #ccc',
  fontSize: '16px',
};

const buttonStyle = (disabled) => ({
  width: '100%',
  padding: '12px',
  background: disabled ? '#ccc' : '#1976d2',
  color: '#fff',
  border: 'none',
  borderRadius: '4px',
  fontSize: '16px',
  cursor: disabled ? 'not-allowed' : 'pointer',
  marginTop: '8px',
  transition: 'background 0.2s',
});

const alertStyle = (type) => ({
  padding: '12px',
  borderRadius: '4px',
  marginBottom: '16px',
  color: type === 'error' ? '#b71c1c' : '#256029',
  background: type === 'error' ? '#ffebee' : '#e8f5e9',
  border: `1px solid ${type === 'error' ? '#f44336' : '#43a047'}`,
  position: 'relative',
});

const closeBtnStyle = {
  position: 'absolute',
  right: '8px',
  top: '8px',
  background: 'none',
  border: 'none',
  fontSize: '16px',
  cursor: 'pointer',
  color: '#888',
};

const TicketSelection = ({ tickets = [], eventId }) => {
  const { user } = useAuth();
  const [selectedTicket, setSelectedTicket] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    if (!selectedTicket) {
      setError('Please select a ticket type');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await ticketService.registerForEvent({
        eventId,
        ticketId: selectedTicket,
        quantity,
        userId: user?.userId
      });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value)) {
      setQuantity(Math.max(1, value));
    }
  };

  const maxQuantity = tickets.find(t => t.id === selectedTicket)?.quantity || undefined;

  return (
    <div style={boxStyle}>
      <h2 style={{ marginBottom: '16px', fontSize: '1.25rem' }}>Ticket Selection</h2>
      
      {error && (
        <div style={alertStyle('error')}>
          {error}
          <button style={closeBtnStyle} onClick={() => setError(null)} aria-label="Close">&times;</button>
        </div>
      )}
      
      {success && (
        <div style={alertStyle('success')}>
          Registration successful! Check your email for confirmation.
        </div>
      )}

      <label htmlFor="ticket-select" style={labelStyle}>Ticket Type</label>
      <select
        id="ticket-select"
        style={selectStyle}
        value={selectedTicket}
        onChange={(e) => setSelectedTicket(e.target.value)}
        disabled={loading || success}
      >
        <option value="" disabled>Select a ticket</option>
        {tickets.map(ticket => (
          <option key={ticket.id} value={ticket.id}>
            {ticket.name} - ${ticket.price.toFixed(2)}
            {ticket.quantity !== undefined ? ` (${ticket.quantity} available)` : ''}
          </option>
        ))}
      </select>

      <label htmlFor="quantity-input" style={labelStyle}>Quantity</label>
      <input
        id="quantity-input"
        style={inputStyle}
        type="number"
        min={1}
        max={maxQuantity}
        value={quantity}
        onChange={handleQuantityChange}
        disabled={loading || success || !selectedTicket}
      />

      <button
        style={buttonStyle(loading || success || !selectedTicket)}
        onClick={handleSubmit}
        disabled={loading || success || !selectedTicket}
      >
        {loading ? 'Processing...' : success ? 'Registered!' : 'Register Now'}
      </button>
    </div>
  );
};

export default TicketSelection;