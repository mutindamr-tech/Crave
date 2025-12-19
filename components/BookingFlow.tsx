
import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, Users, Smartphone, CheckCircle, Loader2, AlertCircle, CalendarPlus, CreditCard, Wallet, Globe, Lock } from 'lucide-react';
import { PlaceSource, Booking, User, PaymentProvider } from '../types';
import { db } from '../services/mockDb';

interface BookingFlowProps {
  restaurant: PlaceSource;
  user: User;
  onClose: () => void;
  onSuccess: () => void;
  initialDate?: string;
  initialTime?: string;
  initialGuests?: number;
}

type Step = 'DETAILS' | 'PAYMENT' | 'SUCCESS';

const BookingFlow: React.FC<BookingFlowProps> = ({ restaurant, user, onClose, onSuccess, initialDate, initialTime, initialGuests }) => {
  const [step, setStep] = useState<Step>('DETAILS');
  const [guests, setGuests] = useState(initialGuests || 2);
  const [date, setDate] = useState(initialDate || new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(initialTime || '19:00');
  const [customerName, setCustomerName] = useState(user.name || '');
  
  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<PaymentProvider>('CARD');
  const [phoneNumber, setPhoneNumber] = useState(user.phone || '');
  // Card Fields
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVC, setCardCVC] = useState('');
  const [cardName, setCardName] = useState('');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [currentBooking, setCurrentBooking] = useState<Booking | null>(null);

  const handleCreateBooking = async () => {
    if (!customerName || !date || !time) {
      setError("Please fill in all details.");
      return;
    }
    setError('');
    setIsProcessing(true);

    try {
      // Create pending booking in DB
      const booking = await db.createBooking({
        restaurantId: 'r1', // Hardcoded for demo to sync with Portal
        restaurantName: restaurant.title,
        userId: user.id,
        customerName,
        customerPhone: phoneNumber || 'N/A',
        date,
        time,
        guests
      });
      setCurrentBooking(booking);
      setIsProcessing(false);
      setStep('PAYMENT');
    } catch (e) {
      setError("Failed to reserve table. Please try again.");
      setIsProcessing(false);
    }
  };

  const handlePayment = async () => {
    if (!currentBooking) return;
    
    // Basic validation based on method
    if (paymentMethod === 'MPESA' && !phoneNumber) {
      setError("Please enter a valid M-Pesa phone number.");
      return;
    }
    if (paymentMethod === 'CARD' && (!cardNumber || !cardExpiry || !cardCVC)) {
      setError("Please fill in all card details.");
      return;
    }

    setIsProcessing(true);
    setError('');
    
    try {
      // Use general processPayment for all methods
      await db.processPayment(currentBooking.id, 500, paymentMethod, {
         phone: phoneNumber,
         cardNumber: paymentMethod === 'CARD' ? cardNumber : undefined,
         paypalEmail: paymentMethod === 'PAYPAL' ? user.email : undefined
      });

      // Send confirmation email
      await db.sendConfirmationEmail(currentBooking.id, user.email);

      setIsProcessing(false);
      setStep('SUCCESS');
    } catch (e) {
      setError("Payment failed. Please try again.");
      setIsProcessing(false);
    }
  };

  const addToCalendar = () => {
    const startTime = `${date.replace(/-/g, '')}T${time.replace(/:/g, '')}00`;
    // Add 2 hours duration approximation
    const hour = parseInt(time.split(':')[0]);
    const endTime = `${date.replace(/-/g, '')}T${(hour + 2).toString().padStart(2, '0')}${time.split(':')[1]}00`;
    
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=Reservation+at+${encodeURIComponent(restaurant.title)}&dates=${startTime}/${endTime}&details=Table+for+${guests}+people.&location=${encodeURIComponent(restaurant.title)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center pointer-events-none">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm pointer-events-auto" onClick={onClose} />
      
      <div className="relative w-full max-w-md bg-slate-900 border-t sm:border border-slate-700 sm:rounded-3xl p-6 pointer-events-auto animate-fade-in-up shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-6 shrink-0">
          <h3 className="text-xl font-bold text-white">
            {step === 'DETAILS' && 'Request Booking'}
            {step === 'PAYMENT' && 'Confirm & Pay'}
            {step === 'SUCCESS' && 'Booking Confirmed'}
          </h3>
          <button onClick={onClose} className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-xl flex items-center gap-2 text-red-400 text-sm shrink-0">
            <AlertCircle className="w-4 h-4" /> {error}
          </div>
        )}

        {/* Scrollable Content */}
        <div className="overflow-y-auto pr-2 custom-scrollbar">
          
          {step === 'DETAILS' && (
            <div className="space-y-4">
               <div>
                <label className="block text-slate-400 text-sm font-bold mb-2">Your Name</label>
                <input 
                  type="text" 
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-lime-400"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-sm font-bold mb-2">Select Date</label>
                <div className="relative">
                   <Calendar className="absolute left-3 top-3 w-5 h-5 text-lime-400" />
                   <input 
                     type="date" 
                     value={date}
                     className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-lime-400"
                     onChange={(e) => setDate(e.target.value)}
                   />
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-slate-400 text-sm font-bold mb-2">Time</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-3 w-5 h-5 text-lime-400" />
                    <select 
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-lime-400 appearance-none"
                      onChange={(e) => setTime(e.target.value)}
                      value={time}
                    >
                      <option value="19:00">7:00 PM</option>
                      <option value="19:30">7:30 PM</option>
                      <option value="20:00">8:00 PM</option>
                      <option value="20:30">8:30 PM</option>
                    </select>
                  </div>
                </div>
                <div className="flex-1">
                  <label className="block text-slate-400 text-sm font-bold mb-2">Guests</label>
                  <div className="relative">
                    <Users className="absolute left-3 top-3 w-5 h-5 text-lime-400" />
                    <select 
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-lime-400 appearance-none"
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                    >
                      {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n} People</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                 <div className="flex justify-between mb-2">
                   <span className="text-slate-400">Reservation Deposit</span>
                   <span className="text-white font-bold">KSh 500</span>
                 </div>
                 <p className="text-xs text-slate-500">Fully refundable if cancelled 24h prior.</p>
              </div>

              <button 
                onClick={handleCreateBooking}
                disabled={isProcessing}
                className="w-full bg-lime-400 text-slate-900 font-bold py-4 rounded-xl hover:bg-lime-300 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Continue to Payment'}
              </button>
            </div>
          )}

          {step === 'PAYMENT' && (
            <div className="space-y-6">
              <div className="text-center mb-4">
                <p className="text-slate-400 text-sm">Total Deposit</p>
                <p className="text-4xl font-bold text-white">KSh 500</p>
              </div>

              {/* Payment Method Selector Grid */}
              <div className="grid grid-cols-2 gap-2">
                 <button 
                   onClick={() => setPaymentMethod('CARD')}
                   className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${paymentMethod === 'CARD' ? 'bg-lime-400 text-slate-900 border-lime-400 shadow-lg' : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'}`}
                 >
                   <CreditCard className="w-6 h-6" />
                   <span className="text-[10px] font-bold uppercase">Card</span>
                 </button>
                 <button 
                   onClick={() => setPaymentMethod('WALLET')}
                   className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${paymentMethod === 'WALLET' ? 'bg-white text-slate-900 border-white shadow-lg' : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'}`}
                 >
                   <Wallet className="w-6 h-6" />
                   <span className="text-[10px] font-bold uppercase">Apple/Google Pay</span>
                 </button>
                 <button 
                   onClick={() => setPaymentMethod('PAYPAL')}
                   className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${paymentMethod === 'PAYPAL' ? 'bg-blue-500 text-white border-blue-500 shadow-lg' : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'}`}
                 >
                   <Globe className="w-6 h-6" />
                   <span className="text-[10px] font-bold uppercase">PayPal</span>
                 </button>
                 <button 
                   onClick={() => setPaymentMethod('MPESA')}
                   className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${paymentMethod === 'MPESA' ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg' : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'}`}
                 >
                   <Smartphone className="w-6 h-6" />
                   <span className="text-[10px] font-bold uppercase">M-Pesa</span>
                 </button>
              </div>

              {/* Conditional Inputs */}
              <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700 min-h-[200px] flex flex-col justify-center">
                 {paymentMethod === 'CARD' && (
                    <div className="space-y-3 animate-fade-in-up">
                        <div className="flex justify-between items-center mb-2">
                           <span className="text-xs font-bold text-slate-400 uppercase">Card Details</span>
                           <div className="flex gap-2">
                              {/* Visual Placeholders for Card Logos */}
                              <div className="w-8 h-5 bg-white rounded flex items-center justify-center text-[8px] font-bold text-blue-600 border border-slate-300">VISA</div>
                              <div className="w-8 h-5 bg-white rounded flex items-center justify-center text-[8px] font-bold text-red-500 border border-slate-300">MC</div>
                           </div>
                        </div>
                        <div>
                           <div className="relative">
                              <CreditCard className="absolute left-3 top-3 w-4 h-4 text-lime-400" />
                              <input 
                                type="text" 
                                placeholder="0000 0000 0000 0000"
                                value={cardNumber}
                                onChange={(e) => setCardNumber(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg py-2.5 pl-10 pr-3 text-white text-sm focus:border-lime-400 focus:outline-none"
                              />
                           </div>
                        </div>
                        <div className="flex gap-3">
                           <div className="flex-1">
                              <input 
                                type="text" 
                                placeholder="MM/YY"
                                value={cardExpiry}
                                onChange={(e) => setCardExpiry(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg py-2.5 px-3 text-white text-sm focus:border-lime-400 focus:outline-none"
                              />
                           </div>
                           <div className="flex-1">
                              <input 
                                type="text" 
                                placeholder="CVC"
                                value={cardCVC}
                                onChange={(e) => setCardCVC(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg py-2.5 px-3 text-white text-sm focus:border-lime-400 focus:outline-none"
                              />
                           </div>
                        </div>
                        <div>
                           <input 
                              type="text" 
                              placeholder="Cardholder Name"
                              value={cardName}
                              onChange={(e) => setCardName(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-600 rounded-lg py-2.5 px-3 text-white text-sm focus:border-lime-400 focus:outline-none"
                           />
                        </div>
                        <div className="flex items-center gap-1.5 mt-2 justify-center text-slate-500">
                           <Lock className="w-3 h-3" />
                           <div className="text-[10px]">Encrypted & Secure</div>
                        </div>
                    </div>
                 )}

                 {paymentMethod === 'WALLET' && (
                    <div className="space-y-4 animate-fade-in-up text-center">
                        <div className="w-12 h-12 bg-white text-slate-900 rounded-full flex items-center justify-center mx-auto shadow-lg">
                           <Wallet className="w-6 h-6" />
                        </div>
                        <p className="text-slate-300 text-sm font-medium">
                           Checkout faster with your digital wallet.
                        </p>
                        <div className="flex flex-col gap-2">
                           <div className="bg-black text-white py-2.5 rounded-lg font-bold text-sm flex items-center justify-center gap-2 cursor-pointer border border-slate-700">
                              <span className="font-medium">Pay with</span> <span className="font-bold"> Pay</span>
                           </div>
                           <div className="bg-white text-slate-900 py-2.5 rounded-lg font-bold text-sm flex items-center justify-center gap-2 cursor-pointer">
                              <span className="font-medium">Pay with</span> <span className="font-bold">G Pay</span>
                           </div>
                        </div>
                    </div>
                 )}

                 {paymentMethod === 'MPESA' && (
                    <div className="space-y-4 animate-fade-in-up text-center">
                        <div className="w-12 h-12 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto">
                           <Smartphone className="w-6 h-6" />
                        </div>
                        <div>
                           <label className="text-xs font-bold text-slate-400 uppercase text-left block mb-1">M-Pesa Number</label>
                           <input 
                              type="tel" 
                              placeholder="07XX XXX XXX"
                              value={phoneNumber}
                              onChange={(e) => setPhoneNumber(e.target.value)}
                              className="w-full bg-slate-900 border border-emerald-500/50 rounded-lg py-3 px-4 text-white text-center text-lg font-mono focus:border-emerald-400 focus:outline-none"
                           />
                        </div>
                        <p className="text-xs text-slate-400">You will receive an STK prompt on your phone.</p>
                    </div>
                 )}

                 {paymentMethod === 'PAYPAL' && (
                    <div className="space-y-4 animate-fade-in-up text-center">
                        <div className="w-12 h-12 bg-blue-500/20 text-blue-500 rounded-full flex items-center justify-center mx-auto">
                           <Globe className="w-6 h-6" />
                        </div>
                        <p className="text-slate-300 text-sm font-medium">
                           You will be redirected to PayPal to securely complete your payment.
                        </p>
                        <div className="text-xs text-slate-500">Supports all major international currencies.</div>
                    </div>
                 )}
              </div>

              <button 
                onClick={handlePayment}
                disabled={isProcessing}
                className={`w-full font-bold py-4 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-95 ${
                    paymentMethod === 'MPESA' ? 'bg-emerald-500 text-white hover:bg-emerald-400' :
                    paymentMethod === 'PAYPAL' ? 'bg-[#0070BA] text-white hover:bg-[#005ea6]' :
                    paymentMethod === 'WALLET' ? 'bg-white text-slate-900 hover:bg-slate-200' :
                    'bg-lime-400 text-slate-900 hover:bg-lime-300'
                }`}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                     {paymentMethod === 'PAYPAL' ? 'Continue to PayPal' : paymentMethod === 'WALLET' ? 'Confirm Payment' : 'Pay KSh 500'}
                  </>
                )}
              </button>
              
              <button onClick={() => setStep('DETAILS')} className="w-full text-slate-400 text-sm hover:text-white">
                Back to Details
              </button>
            </div>
          )}

          {step === 'SUCCESS' && (
            <div className="flex flex-col items-center justify-center text-center space-y-4 py-8 animate-fade-in-up">
              <div className="w-24 h-24 bg-lime-400/20 text-lime-400 rounded-full flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(163,230,53,0.3)]">
                <CheckCircle className="w-12 h-12" />
              </div>
              <h4 className="text-2xl font-bold text-white">You're Booked!</h4>
              <p className="text-slate-400">
                Table for {guests} at {restaurant.title}<br/>
                Deposit paid securely.
              </p>
              
              <button 
                onClick={addToCalendar}
                className="w-full bg-slate-800 text-white font-bold py-3 rounded-xl mt-4 hover:bg-slate-700 flex items-center justify-center gap-2 border border-slate-600 transition-colors"
              >
                <CalendarPlus className="w-5 h-5 text-lime-400" />
                Add to Calendar
              </button>

              <button 
                onClick={onSuccess}
                className="w-full text-slate-400 font-bold py-3 mt-2 hover:text-white transition-colors"
              >
                Close & Return to App
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default BookingFlow;
