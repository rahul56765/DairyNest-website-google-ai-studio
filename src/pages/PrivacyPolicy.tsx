import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft } from 'lucide-react';

export default function PrivacyPolicy() {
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
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-8">
          <ShieldCheck className="w-8 h-8 text-emerald-600" />
        </div>
        <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
        
        <div className="prose prose-stone prose-emerald max-w-none space-y-6">
          <p className="text-lg text-stone-600">Last updated: {new Date().toLocaleDateString()}</p>
          
          <h2 className="text-2xl font-semibold mt-12 mb-4">Information We Collect</h2>
          <p>When you register on the DairyNest website, we collect the following personal information:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Full Name</li>
            <li>Email Address</li>
            <li>Phone Number</li>
            <li>Google Profile Information (such as your profile picture, if available)</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-12 mb-4">Purpose of Collection</h2>
          <p>We use your personal information solely for the following purposes:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Account creation and management</li>
            <li>Customer onboarding and subscription setup</li>
            <li>Customer support and communication regarding your deliveries</li>
            <li>Service improvement and personalization</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-12 mb-4">Information Sharing & Security</h2>
          <p><strong>DairyNest does not sell your personal information.</strong></p>
          <p>We implement robust security measures to protect your customer data from unauthorized access. Your information may be shared only with trusted service providers who require it to operate DairyNest (e.g., our delivery executives and secure cloud hosting providers).</p>

          <h2 className="text-2xl font-semibold mt-12 mb-4">Changes to this Policy</h2>
          <p>DairyNest may update this policy from time to time. Any changes will be posted on this page.</p>

          <h2 className="text-2xl font-semibold mt-12 mb-4">Contact Us</h2>
          <p>If you have any questions about this Privacy Policy, please contact DairyNest Customer Support.</p>
        </div>
      </main>
    </div>
  );
}
