import React from 'react';
import { Link } from 'react-router-dom';
import { UserMinus, ArrowLeft, MessageCircle } from 'lucide-react';

export default function AccountDeletion() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">
      <nav className="border-b border-stone-200 bg-white">
        <div className="max-w-4xl mx-auto px-6 h-20 flex items-center gap-4">
          <Link to="/" className="text-stone-400 hover:text-stone-900 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2">
            <img src="./logo.png" alt="DairyNest" className="w-8 h-8 object-contain" onError={(e) => e.currentTarget.style.display = 'none'} />
            <div className="text-xl font-bold tracking-tight text-emerald-900">DairyNest</div>
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-16">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-8">
          <UserMinus className="w-8 h-8 text-red-600" />
        </div>
        <h1 className="text-4xl font-bold mb-8">Delete Your DairyNest Account</h1>
        
        <div className="prose prose-stone max-w-none space-y-6 text-stone-600 text-lg leading-relaxed">
          <p>
            Customers can request permanent deletion of their DairyNest account by contacting DairyNest Customer Support through WhatsApp, phone, or email.
          </p>
          
          <div className="bg-white border border-stone-200 p-8 rounded-2xl my-8 shadow-sm">
            <h3 className="text-xl font-semibold text-stone-900 mb-4">What happens when you delete your account:</h3>
            <ul className="list-disc pl-6 space-y-3">
              <li>Your account will be permanently deleted and cannot be recovered.</li>
              <li>Personal information will be removed from our active systems, except where retention is required by law (e.g., billing records).</li>
              <li>Access to the account, subscription management, and associated services will be permanently revoked.</li>
            </ul>
          </div>

          <p className="text-sm">
            <em>Note: Identity verification may be required before processing the request to ensure account security. Requests are generally processed within 7 business days.</em>
          </p>

          <div className="pt-12 mt-12 border-t border-stone-200">
            <h2 className="text-2xl font-bold text-stone-900 mb-6">Request Deletion</h2>
            <a 
              href="https://wa.me/1234567890?text=I%20would%20like%20to%20request%20account%20deletion" 
              target="_blank" 
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-8 py-4 bg-[#25D366] text-white rounded-xl font-semibold hover:bg-[#20bd5a] transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              Contact Customer Support on WhatsApp
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
