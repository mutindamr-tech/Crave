import React from 'react';
import { ArrowLeft, Shield, FileText, Code, Database } from 'lucide-react';

interface StaticPageProps {
  onBack: () => void;
}

export const TermsView: React.FC<StaticPageProps> = ({ onBack }) => {
  return (
    <div className="min-h-screen bg-slate-900 pt-24 px-6 pb-12 animate-fade-in-up">
      <div className="max-w-3xl mx-auto">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-lime-400 hover:text-white transition-colors mb-8 font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-slate-800 rounded-xl">
             <FileText className="w-8 h-8 text-lime-400" />
          </div>
          <h1 className="text-4xl font-bold text-white">Terms of Service</h1>
        </div>

        <div className="space-y-8 text-slate-300 leading-relaxed">
          <section>
            <h2 className="text-xl font-bold text-white mb-3">1. Acceptance of Terms</h2>
            <p>By accessing and using the Crave platform ("Service"), you accept and agree to be bound by the terms and provision of this agreement.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">2. Booking Services</h2>
            <p>Crave acts as an intermediary between users and restaurants. We facilitate bookings but do not guarantee table availability until confirmed by the restaurant partner. Cancellations made within 24 hours of the reservation time may be subject to a fee.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">3. User Conduct</h2>
            <p>Users agree not to use the Service for any unlawful purpose or to solicit others to perform or participate in any unlawful acts. Harassment of restaurant staff or other users through our platform is strictly prohibited.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">4. Limitation of Liability</h2>
            <p>In no event shall Crave, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits.</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export const PrivacyView: React.FC<StaticPageProps> = ({ onBack }) => {
  return (
    <div className="min-h-screen bg-slate-900 pt-24 px-6 pb-12 animate-fade-in-up">
      <div className="max-w-3xl mx-auto">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-lime-400 hover:text-white transition-colors mb-8 font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="flex items-center gap-4 mb-8">
           <div className="p-3 bg-slate-800 rounded-xl">
             <Shield className="w-8 h-8 text-lime-400" />
          </div>
          <h1 className="text-4xl font-bold text-white">Privacy Policy</h1>
        </div>

        <div className="space-y-8 text-slate-300 leading-relaxed">
          <section>
            <h2 className="text-xl font-bold text-white mb-3">1. Information We Collect</h2>
            <p>We collect information you provide directly to us, such as when you create an account, make a reservation, or communicate with us. This includes:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>Name and contact information</li>
              <li>Payment information (processed securely via M-Pesa)</li>
              <li>Dining preferences and history</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">2. How We Use Your Information</h2>
            <p>We use the information we collect to facilitate reservations, process payments, personalize your experience, and improve our AI search capabilities.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">3. Data Sharing</h2>
            <p>We share your reservation details (Name, Time, Phone Number) with the restaurant you book with. We do not sell your personal data to third-party advertisers.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">4. Security</h2>
            <p>We take reasonable measures to help protect information about you from loss, theft, misuse and unauthorized access, disclosure, alteration and destruction.</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export const ApiDocsView: React.FC<StaticPageProps> = ({ onBack }) => {
  const endpoints = [
    // Restaurants
    { method: 'GET', path: '/api/v1/restaurants', desc: 'Search: Returns a list of restaurants based on query parameters (e.g., cuisine=Italian, location=Nairobi).' },
    { method: 'GET', path: '/api/v1/restaurants/{id}', desc: 'Returns the detailed profile (menu, photos, reviews) for a specific restaurant.' },
    { method: 'POST', path: '/api/v1/restaurants/availability', desc: 'Checks available time slots for a given restaurant, date, and party size.' },
    
    // Auth & Users
    { method: 'POST', path: '/api/v1/auth/register', desc: 'Creates a new user account.' },
    { method: 'POST', path: '/api/v1/auth/login', desc: 'Authenticates user and returns a JSON Web Token (JWT).' },
    { method: 'GET/PUT', path: '/api/v1/users/profile', desc: "Retrieves/Updates the user's personal details and preferred settings." },

    // Bookings
    { method: 'POST', path: '/api/v1/bookings', desc: 'Creates a new booking: Deducts available tables and updates status.' },
    { method: 'PUT', path: '/api/v1/bookings/{id}', desc: 'Modifies an existing booking (e.g., changing party size or time).' },
    { method: 'DELETE', path: '/api/v1/bookings/{id}', desc: 'Cancels a booking, potentially triggering a refund/deposit change.' },
    { method: 'GET', path: '/api/v1/bookings/mine', desc: 'Retrieves all current and past bookings for the logged-in user.' },
  ];

  const workflowSteps = [
    {
      title: "1. Initiate Deposit",
      user: "User confirms the booking and clicks \"Pay Deposit via M-Pesa\" on the app.",
      system: "Backend creates a Booking record as Pending and a Payment record as Initiated.",
      status: "Booking: Pending"
    },
    {
      title: "2. STK Push Request",
      user: null,
      system: "Backend sends an API request (via the M-Pesa Daraja API) for STK Push, including the amount, user's phone number, and a unique Transaction ID.",
      status: "Payment: Initiated"
    },
    {
      title: "3. User PIN Entry",
      user: "User receives an M-Pesa prompt on their phone and enters their PIN.",
      system: null,
      status: null
    },
    {
      title: "4. Transaction Callback (Crucial)",
      user: "User receives a confirmation SMS from M-Pesa.",
      system: "M-Pesa's API sends a callback (webhook) to your pre-defined secure URL, containing the final status (Success or Failure) and the official M-Pesa Receipt Code.",
      status: "Payment: Success/Failed"
    },
    {
      title: "5. Final Confirmation",
      user: null,
      system: "Backend processes the callback: If Success: Updates Payment to Success and updates Booking to Confirmed. If Failure: Updates Payment to Failed and sends a failure notification to the user.",
      status: "Booking: Confirmed/Pending"
    },
    {
      title: "6. Notification",
      user: "User receives the final in-app notification and SMS confirmation.",
      system: null,
      status: null
    }
  ];

  return (
    <div className="min-h-screen bg-slate-900 pt-24 px-6 pb-12 animate-fade-in-up">
      <div className="max-w-4xl mx-auto">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-lime-400 hover:text-white transition-colors mb-8 font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="flex items-center gap-4 mb-8">
           <div className="p-3 bg-slate-800 rounded-xl">
             <Code className="w-8 h-8 text-lime-400" />
          </div>
          <div>
             <h1 className="text-4xl font-bold text-white">API Documentation</h1>
             <p className="text-slate-400 mt-2">v1.0.0 Public Routes</p>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-3xl overflow-hidden mb-16">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900/50 border-b border-slate-700">
                  <th className="p-6 text-slate-400 font-bold text-sm uppercase tracking-wider">Method</th>
                  <th className="p-6 text-slate-400 font-bold text-sm uppercase tracking-wider">Endpoint</th>
                  <th className="p-6 text-slate-400 font-bold text-sm uppercase tracking-wider">Function</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {endpoints.map((ep, idx) => (
                  <tr key={idx} className="hover:bg-slate-700/30 transition-colors">
                    <td className="p-6 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-lg text-xs font-bold ${
                        ep.method.includes('GET') && !ep.method.includes('PUT') ? 'bg-blue-500/20 text-blue-400' :
                        ep.method.includes('POST') ? 'bg-yellow-500/20 text-yellow-400' :
                        ep.method.includes('PUT') ? 'bg-purple-500/20 text-purple-400' :
                        ep.method.includes('DELETE') ? 'bg-red-500/20 text-red-400' :
                        'bg-slate-500/20 text-slate-400'
                      }`}>
                        {ep.method}
                      </span>
                    </td>
                    <td className="p-6 font-mono text-sm text-lime-400">
                      {ep.path}
                    </td>
                    <td className="p-6 text-slate-300 text-sm leading-relaxed">
                      {ep.desc}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Workflow Section */}
        <div className="flex items-center gap-4 mb-8">
           <div className="p-3 bg-slate-800 rounded-xl">
             <Database className="w-8 h-8 text-lime-400" />
           </div>
           <div>
             <h2 className="text-3xl font-bold text-white">M-Pesa Payment Workflow</h2>
             <p className="text-slate-400 mt-1">Real-time deposit processing logic</p>
           </div>
        </div>

        <div className="relative border-l-2 border-slate-800 ml-4 space-y-12 pb-4">
           {workflowSteps.map((step, idx) => (
             <div key={idx} className="relative pl-8 group">
               {/* Dot */}
               <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-slate-900 border-2 border-slate-600 group-hover:border-lime-400 group-hover:bg-lime-400 transition-all shadow-[0_0_0_4px_rgba(15,23,42,1)]" />
               
               <h3 className="text-xl font-bold text-white mb-3 group-hover:text-lime-400 transition-colors">{step.title}</h3>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {step.user && (
                    <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/50">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">User Action</span>
                      <p className="text-slate-300 text-sm leading-relaxed">{step.user}</p>
                    </div>
                 )}
                 {step.system && (
                    <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/50">
                      <span className="text-[10px] font-black text-lime-400/70 uppercase tracking-widest block mb-2">System Action</span>
                      <p className="text-slate-300 text-sm leading-relaxed">{step.system}</p>
                    </div>
                 )}
               </div>

               {step.status && (
                 <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 bg-lime-400/5 border border-lime-400/20 rounded-lg">
                    <div className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse" />
                    <span className="text-xs font-mono font-bold text-lime-400">{step.status}</span>
                 </div>
               )}
             </div>
           ))}
        </div>
      </div>
    </div>
  );
};
