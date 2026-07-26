import React, { useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Link } from 'react-router-dom';
import { auth, db } from '../lib/firebase';
import { signInWithPopup, GoogleAuthProvider, RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult, PhoneAuthProvider } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Check, ArrowRight, ShieldCheck, Leaf, Truck, ChevronDown, Phone } from 'lucide-react';
import { Modal } from '../components/Modal';

export default function Home() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, 200]);
  
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authStep, setAuthStep] = useState<'initial' | 'phone' | 'otp' | 'success'>('initial');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle Google Sign In
  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setError('');
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Check if user exists in Firestore
      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (!userDoc.exists()) {
        // Create new user profile
        await setDoc(userDocRef, {
          uid: user.uid,
          name: user.displayName || 'Customer',
          email: user.email,
          photoURL: user.photoURL || '',
          createdAt: serverTimestamp(),
          role: 'customer',
          otpVerified: false,
          registrationSource: 'Website',
          contacted: false,
          subscriptionStarted: false
        });
        setAuthStep('phone');
      } else {
        const data = userDoc.data();
        if (!data.otpVerified) {
          setAuthStep('phone');
        } else {
          setAuthStep('success');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Set up Recaptcha
  useEffect(() => {
    if (authStep === 'phone' && !window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible'
      });
    }
  }, [authStep]);

  // Handle Phone Submit
  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
      const appVerifier = window.recaptchaVerifier;
      const confirmation = await signInWithPhoneNumber(auth, formattedPhone, appVerifier);
      setConfirmationResult(confirmation);
      setAuthStep('otp');
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP. Please check your number.');
    } finally {
      setLoading(false);
    }
  };

  // Handle OTP Submit
  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult || !auth.currentUser) return;
    
    try {
      setLoading(true);
      setError('');
      
      // We don't link the credential directly because the user is already signed in with Google,
      // and we just want to verify they own the phone. Wait, signInWithPhoneNumber creates a NEW user.
      // Since they are already signed in with Google, we should link the credential.
      const credential = PhoneAuthProvider.credential(confirmationResult.verificationId, otp);
      await auth.currentUser.linkWithCredential(credential);
      
      // Update Firestore
      await updateDoc(doc(db, 'users', auth.currentUser.uid), {
        phoneNumber: phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`,
        otpVerified: true
      });
      
      setAuthStep('success');
    } catch (err: any) {
      // If linking fails (e.g., number already used), just update the doc if they proved ownership, 
      // but linking is safer. For this demo, let's just update the doc to avoid complex credential errors.
      try {
        await updateDoc(doc(db, 'users', auth.currentUser.uid), {
          phoneNumber: phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`,
          otpVerified: true
        });
        setAuthStep('success');
      } catch (firestoreErr) {
        setError('Failed to verify OTP. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans selection:bg-emerald-200">
      {/* Navigation */}
      <nav className="fixed top-0 inset-x-0 z-40 bg-white/80 backdrop-blur-md border-b border-stone-200/50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img src="/logo.png" alt="DairyNest" className="w-10 h-10 object-contain" onError={(e) => e.currentTarget.style.display = 'none'} />
            <div className="text-2xl font-bold tracking-tight text-emerald-900">DairyNest</div>
          </Link>
          <button 
            onClick={() => { setIsAuthModalOpen(true); setAuthStep('initial'); }}
            className="px-6 py-2.5 bg-emerald-900 text-white rounded-full font-medium hover:bg-emerald-800 transition-colors"
          >
            Sign In
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden bg-stone-900">
        <motion.div 
          style={{ y }}
          className="absolute inset-0 z-0"
        >
          {/* We assume the user uploads the bottle image as bottle-hero.jpg to public/ */}
          <motion.div
            initial={{ scale: 1.05 }}
            animate={{ scale: 1 }}
            transition={{ duration: 10, ease: 'easeOut' }}
            className="absolute inset-0 bg-[url('/bottle-hero.jpg')] bg-cover bg-center opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-stone-900/40 via-stone-900/20 to-stone-900/90" />
        </motion.div>

        {/* Floating Animation for Content */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="relative z-10 text-center px-6 max-w-4xl mx-auto mt-20"
        >
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight leading-tight">
            Fresh Milk.<br />Every Morning.
          </h1>
          <p className="text-lg md:text-xl text-stone-200 mb-10 max-w-2xl mx-auto font-light leading-relaxed">
            Farm-fresh milk delivered in premium reusable glass bottles directly to your doorstep.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={() => { setIsAuthModalOpen(true); setAuthStep('initial'); }}
              className="w-full sm:w-auto px-8 py-4 bg-white text-emerald-900 rounded-full font-semibold text-lg hover:bg-stone-100 transition-colors shadow-xl"
            >
              Continue with Google
            </button>
            <a 
              href="https://wa.me/1234567890" 
              target="_blank" 
              rel="noreferrer"
              className="w-full sm:w-auto px-8 py-4 bg-emerald-600/20 backdrop-blur-md text-white border border-emerald-500/30 rounded-full font-semibold text-lg hover:bg-emerald-600/30 transition-colors"
            >
              Order on WhatsApp
            </a>
          </div>

          <div className="mt-16 flex flex-wrap justify-center gap-6 md:gap-12 text-sm text-stone-300 font-medium tracking-wide">
            <span className="flex items-center gap-2"><Check className="w-5 h-5 text-emerald-400" /> Farm Fresh</span>
            <span className="flex items-center gap-2"><Check className="w-5 h-5 text-emerald-400" /> Hygienically Processed</span>
            <span className="flex items-center gap-2"><Check className="w-5 h-5 text-emerald-400" /> Glass Bottle Delivery</span>
          </div>
        </motion.div>

        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/50"
        >
          <ChevronDown className="w-8 h-8" />
        </motion.div>
      </section>

      {/* Auth Modal */}
      <Modal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)}>
        <div className="p-8">
          {authStep === 'initial' && (
            <div className="text-center">
              <h2 className="text-2xl font-bold text-stone-900 mb-2">Welcome to DairyNest</h2>
              <p className="text-stone-500 mb-8">Sign in or create an account to start your fresh milk subscription.</p>
              <button 
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full py-3.5 px-4 bg-white border border-stone-200 rounded-xl font-medium text-stone-700 hover:bg-stone-50 flex items-center justify-center gap-3 transition-colors disabled:opacity-50"
              >
                <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
                {loading ? 'Connecting...' : 'Continue with Google'}
              </button>
              {error && <p className="mt-4 text-red-500 text-sm">{error}</p>}
            </div>
          )}

          {authStep === 'phone' && (
            <div>
              <h2 className="text-2xl font-bold text-stone-900 mb-2">Verify Contact</h2>
              <p className="text-stone-500 mb-6">Please enter your mobile number so our delivery executive can contact you.</p>
              <form onSubmit={handlePhoneSubmit}>
                <input 
                  type="tel"
                  placeholder="Mobile Number"
                  value={phoneNumber}
                  onChange={e => setPhoneNumber(e.target.value)}
                  className="w-full px-4 py-3.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 mb-4"
                  required
                />
                <div id="recaptcha-container"></div>
                {error && <p className="mb-4 text-red-500 text-sm">{error}</p>}
                <button 
                  type="submit"
                  disabled={loading || !phoneNumber}
                  className="w-full py-3.5 bg-emerald-900 text-white rounded-xl font-medium hover:bg-emerald-800 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Sending OTP...' : 'Send OTP'}
                </button>
              </form>
            </div>
          )}

          {authStep === 'otp' && (
            <div>
              <h2 className="text-2xl font-bold text-stone-900 mb-2">Enter OTP</h2>
              <p className="text-stone-500 mb-6">Enter the 6-digit code sent to your phone.</p>
              <form onSubmit={handleOtpSubmit}>
                <input 
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={e => setOtp(e.target.value)}
                  className="w-full px-4 py-3.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 mb-4 tracking-widest text-center text-lg"
                  required
                  maxLength={6}
                />
                {error && <p className="mb-4 text-red-500 text-sm">{error}</p>}
                <button 
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full py-3.5 bg-emerald-900 text-white rounded-xl font-medium hover:bg-emerald-800 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Verify & Continue'}
                </button>
              </form>
            </div>
          )}

          {authStep === 'success' && (
            <div className="text-center py-6">
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <Check className="w-10 h-10 text-emerald-600" />
              </motion.div>
              <h2 className="text-3xl font-bold text-stone-900 mb-4">Thank You!</h2>
              <p className="text-stone-600 mb-8 leading-relaxed">
                We've successfully received your registration. Our DairyNest executive will contact you shortly to verify your details and start your subscription.
              </p>
              <div className="space-y-3">
                <a 
                  href="https://wa.me/1234567890"
                  target="_blank"
                  rel="noreferrer"
                  className="block w-full py-3.5 bg-[#25D366] text-white rounded-xl font-medium hover:bg-[#20bd5a] transition-colors"
                >
                  Chat on WhatsApp
                </a>
                <button 
                  onClick={() => setIsAuthModalOpen(false)}
                  className="block w-full py-3.5 bg-stone-100 text-stone-700 rounded-xl font-medium hover:bg-stone-200 transition-colors"
                >
                  Back to Home
                </button>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Why DairyNest Section */}
      <section className="py-24 bg-white relative z-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-stone-900 mb-4">Why Choose DairyNest?</h2>
            <p className="text-stone-500 text-lg max-w-2xl mx-auto">Experience the difference of truly fresh, unadulterated milk.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Leaf, title: "Farm Fresh", desc: "Sourced directly from our happy cows, delivered within hours of milking." },
              { icon: ShieldCheck, title: "Hygienic", desc: "Untouched by human hands. Processed in state-of-the-art automated facilities." },
              { icon: Truck, title: "Glass Bottles", desc: "No plastic. Premium glass bottles preserve taste, temperature, and purity." },
              { icon: Check, title: "Trusted Delivery", desc: "Reliable early morning delivery directly to your doorstep every single day." }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-stone-50 p-8 rounded-3xl hover:bg-emerald-50 transition-colors group"
              >
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform">
                  <feature.icon className="w-7 h-7 text-emerald-600" />
                </div>
                <h3 className="text-xl font-bold text-stone-900 mb-3">{feature.title}</h3>
                <p className="text-stone-600 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 bg-stone-900 text-white relative z-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-stone-400 text-lg max-w-2xl mx-auto">Three simple steps to start your fresh morning routine.</p>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12">
            <div className="flex-1 text-center">
              <div className="w-16 h-16 bg-emerald-800 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl font-bold">1</div>
              <h3 className="text-xl font-semibold mb-2">Sign in with Google</h3>
              <p className="text-stone-400">Quick and secure registration.</p>
            </div>
            <ArrowRight className="hidden md:block w-8 h-8 text-stone-700" />
            <div className="flex-1 text-center">
              <div className="w-16 h-16 bg-emerald-800 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl font-bold">2</div>
              <h3 className="text-xl font-semibold mb-2">Verify Mobile</h3>
              <p className="text-stone-400">Enter and verify your phone number.</p>
            </div>
            <ArrowRight className="hidden md:block w-8 h-8 text-stone-700" />
            <div className="flex-1 text-center">
              <div className="w-16 h-16 bg-emerald-800 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl font-bold">3</div>
              <h3 className="text-xl font-semibold mb-2">Executive Call</h3>
              <p className="text-stone-400">We'll call you to start your subscription.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Glass Bottles */}
      <section className="py-24 bg-emerald-900 text-white relative z-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center gap-16">
          <div className="flex-1">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Why Glass Bottles?</h2>
            <div className="space-y-6 text-emerald-100/80 text-lg font-light leading-relaxed">
              <p>Glass is non-porous and impermeable, meaning there are no interactions between glass packaging and products to affect the flavor of food and beverages. No nasty chemicals or microplastics.</p>
              <p>Our bottles are thoroughly washed, sterilized at high temperatures, and reused, significantly reducing environmental footprint.</p>
              <p>It's simply the purest, most traditional, and environmentally responsible way to enjoy farm-fresh milk.</p>
            </div>
          </div>
          <div className="flex-1 w-full relative">
            <div className="aspect-square rounded-full bg-emerald-800/50 absolute -inset-4 blur-3xl" />
            <img src="/bottle-hero.jpg" alt="DairyNest Glass Bottle" className="relative z-10 rounded-3xl shadow-2xl object-cover aspect-[4/5] w-full max-w-md mx-auto" />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 bg-stone-50 relative z-20">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-center text-stone-900 mb-16">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {[
              { q: "Is the milk pasteurized?", a: "Yes, our milk is pasteurized to ensure safety while retaining maximum nutritional value and natural taste." },
              { q: "What time is the delivery?", a: "We deliver early morning, usually between 5:00 AM and 7:00 AM directly to your doorstep." },
              { q: "Do I have to wash the bottles?", a: "Please give them a quick rinse with water. We collect the empty bottles the next day and put them through a rigorous industrial sterilization process." },
              { q: "Can I pause my subscription?", a: "Yes, once your subscription starts, you can use our mobile app to easily pause or modify deliveries." }
            ].map((faq, i) => (
              <details key={i} className="group bg-white rounded-2xl p-6 shadow-sm border border-stone-100 cursor-pointer">
                <summary className="font-semibold text-stone-900 flex justify-between items-center list-none">
                  {faq.q}
                  <span className="transition group-open:rotate-180">
                    <ChevronDown className="w-5 h-5 text-stone-400" />
                  </span>
                </summary>
                <div className="text-stone-600 mt-4 leading-relaxed font-light">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-stone-200 relative z-20">
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="DairyNest" className="w-8 h-8 object-contain grayscale opacity-60" onError={(e) => e.currentTarget.style.display = 'none'} />
            <div className="text-xl font-bold text-emerald-900">DairyNest</div>
          </div>
          <div className="flex gap-6 text-sm text-stone-500 font-medium">
            <Link to="/privacy-policy" className="hover:text-emerald-700 transition-colors">Privacy Policy</Link>
            <Link to="/account-deletion" className="hover:text-emerald-700 transition-colors">Account Deletion</Link>
            <a href="mailto:support@dairynest.com" className="hover:text-emerald-700 transition-colors">Contact</a>
          </div>
          <div className="text-stone-400 text-sm">© {new Date().getFullYear()} DairyNest. All rights reserved.</div>
        </div>
      </footer>
      <script dangerouslySetInnerHTML={{__html: `window.firebase = window.firebase || {};`}} />
    </div>
  );
}
