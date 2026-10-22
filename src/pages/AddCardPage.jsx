import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card/Card.jsx'; 

const formatCardNumber = (value) => {
  const cleaned = value.replace(/\D+/g, '');
  const matches = cleaned.match(/\d{1,4}/g);
  return matches ? matches.join(' ') : '';
};

const formatExpiryDate = (value) => {
  const cleaned = value.replace(/\D+/g, '');
  if (cleaned.length >= 3) {
    return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
  }
  return cleaned;
};

function AddCardPage({ onAddCard }) { 
  const navigate = useNavigate();
  const [cardDetails, setCardDetails] = useState({
    number: '',
    holder: '',
    expiry: '',
    cvv: '',
    type: 'Visa',
    cardType: 'credit',
  });

  const handleChange = (e) => {
    let { name, value } = e.target;
    let formattedValue = value;

    if (name === 'number') {
      formattedValue = formatCardNumber(value);
      // Basic detection
      if (value.startsWith('4')) {
        setCardDetails(prev => ({ ...prev, type: 'Visa' }));
      } else if (value.startsWith('5')) {
        setCardDetails(prev => ({ ...prev, type: 'Mastercard' }));
      } else if (value.startsWith('3')) {
        setCardDetails(prev => ({ ...prev, type: 'American Express' }));
      }
    } else if (name === 'expiry') {
      formattedValue = formatExpiryDate(value);
    } else if (name === 'cvv') {
      formattedValue = value.replace(/\D+/g, '');
    }

    setCardDetails(prev => ({ ...prev, [name]: formattedValue }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Submitting new card:', cardDetails);
    
    const submissionData = {
      ...cardDetails,
      number: cardDetails.number.replace(/\s+/g, ''),
    };

    if (onAddCard) {
      onAddCard(submissionData);
    }

    navigate('/');
  };

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-6">
      <h1 className="hapa-title text-center">REGISTER PROTOCOL NODE</h1>

      {/* Card Preview */}
      <div className="flex justify-center">
        <Card cardData={{
          last4: cardDetails.number.replace(/\s+/g, '').slice(-4) || '••••',
          holder: cardDetails.holder || 'HAPA NODE ACCREDITATION',
          expiry: cardDetails.expiry || 'MM/YY',
          type: cardDetails.type,
          cardType: cardDetails.cardType,
          status: 'Active'
        }} />
      </div>

      <div className="hapa-panel" data-variant="notch">
        <header className="hapa-panel-head">
          <h4>NODE REGISTRATION FORM</h4>
        </header>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 font-mono text-xs uppercase tracking-wider text-white">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Card Number Input */}
            <div className="md:col-span-2 space-y-2">
              <label htmlFor="number" className="block text-[var(--hapa-muted)]">Card Number</label>
              <input
                type="text"
                id="number"
                name="number"
                required
                value={cardDetails.number}
                onChange={handleChange}
                className="hapa-input w-full font-mono tracking-widest"
                placeholder="0000 0000 0000 0000"
                maxLength={19}
                inputMode="numeric"
                style={{ height: '36px' }}
              />
            </div>

            {/* Card Holder */}
            <div className="md:col-span-2 space-y-2">
              <label htmlFor="holder" className="block text-[var(--hapa-muted)]">Card Holder Name</label>
              <input
                type="text"
                id="holder"
                name="holder"
                required
                value={cardDetails.holder}
                onChange={handleChange}
                className="hapa-input w-full uppercase"
                placeholder="NAME AS IT APPEARS ON CARD"
                style={{ height: '36px' }}
              />
            </div>

            {/* Expiry Date Input */}
            <div className="space-y-2">
              <label htmlFor="expiry" className="block text-[var(--hapa-muted)]">Expiry Date</label>
              <input
                type="text"
                id="expiry"
                name="expiry"
                required
                value={cardDetails.expiry}
                onChange={handleChange}
                className="hapa-input w-full font-mono"
                placeholder="MM/YY"
                maxLength={5}
                inputMode="numeric"
                style={{ height: '36px' }}
              />
            </div>

            {/* CVV Input */}
            <div className="space-y-2">
              <label htmlFor="cvv" className="block text-[var(--hapa-muted)]">CVV</label>
              <input
                type="text"
                id="cvv"
                name="cvv"
                required
                value={cardDetails.cvv}
                onChange={handleChange}
                className="hapa-input w-full font-mono"
                placeholder="123"
                maxLength={4}
                inputMode="numeric"
                style={{ height: '36px' }}
              />
            </div>
          </div>

          {/* Card Type Selection */}
          <div className="space-y-2">
            <label className="block text-[var(--hapa-muted)]">Card Type</label>
            <div className="flex items-center space-x-6">
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="cardType"
                  value="credit"
                  checked={cardDetails.cardType === 'credit'}
                  onChange={handleChange}
                  className="hapa-radio"
                />
                <span className="ml-2 font-bold">Credit</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="cardType"
                  value="debit"
                  checked={cardDetails.cardType === 'debit'}
                  onChange={handleChange}
                  className="hapa-radio"
                />
                <span className="ml-2 font-bold">Debit</span>
              </label>
            </div>
          </div>

          {/* Submit Button */}
          <div className="mt-6 flex justify-end space-x-3 pt-3 border-t border-[var(--hapa-line)]">
             <button
              type="button" 
              onClick={() => navigate('/')} 
              className="hapa-btn text-xs font-bold uppercase tracking-wider px-4"
              data-intent="ghost"
              style={{ minHeight: '34px' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="hapa-btn text-xs font-bold uppercase tracking-wider px-4"
              data-intent="primary"
              style={{ minHeight: '34px' }}
            >
              Add Card
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddCardPage;
