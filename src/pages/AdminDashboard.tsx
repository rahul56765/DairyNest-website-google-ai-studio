import React, { useEffect, useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { format, isToday, isThisWeek, isThisMonth } from 'date-fns';
import { Users, LayoutDashboard, Settings as SettingsIcon, LogOut, CheckCircle2, XCircle, Search, Edit2, Trash2 } from 'lucide-react';

export default function AdminDashboard() {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        // Just relying on client-side check for UI. The Firestore rules will prevent actual reads/writes if not admin.
        if (user.email === 'rahul56765us@gmail.com') {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
    });
    return unsubscribe;
  }, []);

  if (isAdmin === null) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (isAdmin === false) return <div className="min-h-screen flex flex-col items-center justify-center gap-4">
    <h1 className="text-2xl font-bold">Access Denied</h1>
    <p>You must be an administrator to view this page.</p>
    <Link to="/" className="text-emerald-600 hover:underline">Return to Home</Link>
  </div>;

  return (
    <div className="min-h-screen bg-stone-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-stone-900 text-stone-300 flex flex-col">
        <div className="p-6">
          <div className="text-2xl font-bold text-white tracking-tight">DairyNest Admin</div>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          <Link to="/admin" className="flex items-center gap-3 px-4 py-3 bg-stone-800 text-white rounded-xl">
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </Link>
          <Link to="/admin/customers" className="flex items-center gap-3 px-4 py-3 hover:bg-stone-800 hover:text-white rounded-xl transition-colors">
            <Users className="w-5 h-5" />
            Customers
          </Link>
          <Link to="/admin/settings" className="flex items-center gap-3 px-4 py-3 hover:bg-stone-800 hover:text-white rounded-xl transition-colors">
            <SettingsIcon className="w-5 h-5" />
            Settings
          </Link>
        </nav>
        <div className="p-4 border-t border-stone-800">
          <button 
            onClick={() => { auth.signOut(); navigate('/'); }}
            className="flex items-center gap-3 px-4 py-3 w-full hover:bg-stone-800 hover:text-white rounded-xl transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <Routes>
          <Route path="/" element={<DashboardStats />} />
          <Route path="/customers" element={<CustomersList />} />
          <Route path="/settings" element={<div className="p-8"><h1 className="text-2xl font-bold">Settings</h1><p className="mt-4 text-stone-500">Settings editor coming soon.</p></div>} />
        </Routes>
      </main>
    </div>
  );
}

function DashboardStats() {
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, []);

  const total = users.length;
  const today = users.filter(u => u.createdAt && isToday(u.createdAt.toDate())).length;
  const week = users.filter(u => u.createdAt && isThisWeek(u.createdAt.toDate())).length;
  const month = users.filter(u => u.createdAt && isThisMonth(u.createdAt.toDate())).length;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-stone-900 mb-8">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <StatCard title="Total Registrations" value={total} />
        <StatCard title="Today's Registrations" value={today} />
        <StatCard title="This Week" value={week} />
        <StatCard title="This Month" value={month} />
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
        <h2 className="text-xl font-bold text-stone-900 mb-6">Recent Registrations</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-stone-500 border-b border-stone-200">
              <tr>
                <th className="pb-3 font-medium">Customer</th>
                <th className="pb-3 font-medium">Contact</th>
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium">OTP Verified</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {users.slice(0, 5).map(user => (
                <tr key={user.id}>
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      {user.photoURL ? (
                        <img src={user.photoURL} alt="" className="w-8 h-8 rounded-full" />
                      ) : (
                        <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-bold">
                          {user.name?.[0]}
                        </div>
                      )}
                      <div>
                        <div className="font-medium text-stone-900">{user.name}</div>
                        <div className="text-stone-500 text-xs">{user.registrationSource}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    <div>{user.phoneNumber || 'N/A'}</div>
                    <div className="text-stone-500">{user.email}</div>
                  </td>
                  <td className="py-4 text-stone-500">
                    {user.createdAt ? format(user.createdAt.toDate(), 'PP p') : 'N/A'}
                  </td>
                  <td className="py-4">
                    {user.otpVerified ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-400" />
                    )}
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-stone-500">No registrations yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value }: { title: string, value: number }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
      <div className="text-stone-500 text-sm font-medium mb-2">{title}</div>
      <div className="text-4xl font-bold text-stone-900">{value}</div>
    </div>
  );
}

function CustomersList() {
  const [users, setUsers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, []);

  const filteredUsers = users.filter(u => 
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.phoneNumber?.includes(searchTerm)
  );

  const toggleStatus = async (id: string, field: 'contacted' | 'subscriptionStarted', currentValue: boolean) => {
    try {
      await updateDoc(doc(db, 'users', id), {
        [field]: !currentValue
      });
    } catch (error) {
      console.error("Error updating user", error);
    }
  };

  const deleteUser = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      try {
        await deleteDoc(doc(db, 'users', id));
      } catch (error) {
        console.error("Error deleting user", error);
      }
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-stone-900">Customers</h1>
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input 
            type="text" 
            placeholder="Search customers..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border border-stone-200 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-stone-50 text-stone-500 border-b border-stone-200">
              <tr>
                <th className="px-6 py-4 font-medium">Customer</th>
                <th className="px-6 py-4 font-medium">Phone & Email</th>
                <th className="px-6 py-4 font-medium">Registered</th>
                <th className="px-6 py-4 font-medium text-center">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-stone-50/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {user.photoURL ? (
                        <img src={user.photoURL} alt="" className="w-10 h-10 rounded-full object-cover border border-stone-200" />
                      ) : (
                        <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-bold border border-emerald-200">
                          {user.name?.[0]}
                        </div>
                      )}
                      <div>
                        <div className="font-semibold text-stone-900">{user.name}</div>
                        <div className="text-stone-500 text-xs flex items-center gap-1">
                          {user.otpVerified ? <CheckCircle2 className="w-3 h-3 text-emerald-500" /> : <XCircle className="w-3 h-3 text-red-400" />}
                          OTP {user.otpVerified ? 'Verified' : 'Pending'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-stone-900">{user.phoneNumber || 'N/A'}</div>
                    <div className="text-stone-500 text-xs">{user.email}</div>
                  </td>
                  <td className="px-6 py-4 text-stone-500">
                    <div>{user.createdAt ? format(user.createdAt.toDate(), 'MMM d, yyyy') : 'N/A'}</div>
                    <div className="text-xs">{user.createdAt ? format(user.createdAt.toDate(), 'h:mm a') : ''}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-2 items-center">
                      <button 
                        onClick={() => toggleStatus(user.id, 'contacted', user.contacted)}
                        className={`px-3 py-1 text-xs rounded-full font-medium w-32 border ${user.contacted ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-stone-100 text-stone-600 border-stone-200'}`}
                      >
                        {user.contacted ? 'Contacted' : 'Not Contacted'}
                      </button>
                      <button 
                        onClick={() => toggleStatus(user.id, 'subscriptionStarted', user.subscriptionStarted)}
                        className={`px-3 py-1 text-xs rounded-full font-medium w-32 border ${user.subscriptionStarted ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-stone-100 text-stone-600 border-stone-200'}`}
                      >
                        {user.subscriptionStarted ? 'Subscribed' : 'No Subscription'}
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 text-stone-400 hover:text-emerald-600 bg-white border border-stone-200 rounded-lg shadow-sm hover:shadow transition-all">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => deleteUser(user.id)} className="p-2 text-stone-400 hover:text-red-600 bg-white border border-stone-200 rounded-lg shadow-sm hover:shadow transition-all">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
