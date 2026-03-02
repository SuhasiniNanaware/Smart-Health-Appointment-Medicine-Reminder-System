import { 
  LayoutDashboard, 
  Calendar, 
  Pill, 
  Bell, 
  User, 
  LogOut, 
  Plus, 
  MapPin, 
  Clock,
  ChevronRight,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { useAuth } from './hooks/useAuth';

// --- COMPONENTS ---

const Navbar = ({ activeTab, setActiveTab, logout, user }: any) => (
  <nav className="fixed left-0 top-0 h-full w-20 md:w-64 bg-white border-r border-slate-200 flex flex-col z-50">
    <div className="p-6 flex items-center gap-3">
      <div className="w-10 h-10 bg-medical-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
        <Activity size={24} />
      </div>
      <span className="hidden md:block font-bold text-xl tracking-tight text-slate-800">HealthHub</span>
    </div>
    
    <div className="flex-1 px-4 py-8 space-y-2">
      {[
        { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { id: 'appointments', icon: Calendar, label: 'Appointments' },
        { id: 'medicines', icon: Pill, label: 'Medicines' },
        { id: 'notifications', icon: Bell, label: 'Notifications' },
        { id: 'profile', icon: User, label: 'Profile' },
      ].map((item) => (
        <button
          key={item.id}
          onClick={() => setActiveTab(item.id)}
          className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all duration-200 ${
            activeTab === item.id 
              ? 'bg-medical-primary text-white shadow-md shadow-blue-100' 
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          <item.icon size={20} />
          <span className="hidden md:block font-medium">{item.label}</span>
        </button>
      ))}
    </div>

    <div className="p-4 border-t border-slate-100">
      <button 
        onClick={logout}
        className="w-full flex items-center gap-4 p-3 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors"
      >
        <LogOut size={20} />
        <span className="hidden md:block font-medium">Logout</span>
      </button>
    </div>
  </nav>
);

const Dashboard = () => {
  const [stats] = useState([
    { label: 'Next Dose', value: '12:30 PM', sub: 'Amoxicillin', icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Appointments', value: '2', sub: 'Upcoming this week', icon: Calendar, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Health Score', value: '92%', sub: 'Based on activity', icon: Activity, color: 'text-purple-600', bg: 'bg-purple-50' },
  ]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Welcome back, Alex</h1>
        <p className="text-slate-500 mt-1">Here's what's happening with your health today.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={stat.label} 
            className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mb-4`}>
              <stat.icon size={24} />
            </div>
            <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</h3>
            <p className="text-slate-400 text-xs mt-2">{stat.sub}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-slate-900">Today's Schedule</h2>
            <button className="text-medical-primary text-sm font-semibold hover:underline">View All</button>
          </div>
          <div className="space-y-4">
            {[
              { time: '08:00 AM', task: 'Vitamin D3', type: 'Medicine', status: 'Completed' },
              { time: '12:30 PM', task: 'Amoxicillin', type: 'Medicine', status: 'Upcoming' },
              { time: '04:00 PM', task: 'Dr. Sarah Smith', type: 'Appointment', status: 'Upcoming' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="text-sm font-bold text-slate-400 w-20">{item.time}</div>
                <div className="flex-1">
                  <p className="font-semibold text-slate-800">{item.task}</p>
                  <p className="text-xs text-slate-500">{item.type}</p>
                </div>
                <div className={`text-xs font-bold px-3 py-1 rounded-full ${
                  item.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                }`}>
                  {item.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-medical-primary p-8 rounded-3xl text-white relative overflow-hidden shadow-xl shadow-blue-200">
          <div className="relative z-10">
            <h2 className="text-2xl font-bold mb-2">Need a checkup?</h2>
            <p className="text-blue-50 mb-6 max-w-[240px]">Book an appointment with our top-rated specialists in seconds.</p>
            <button className="bg-white text-medical-primary px-6 py-3 rounded-xl font-bold hover:bg-blue-50 transition-colors flex items-center gap-2">
              Book Now <ChevronRight size={18} />
            </button>
          </div>
          <Activity size={120} className="absolute -bottom-8 -right-8 text-white/10 rotate-12" />
        </div>
      </div>
    </div>
  );
};

const Appointments = () => {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);

  useEffect(() => {
    fetch('/api/doctors')
      .then(res => res.json())
      .then(data => {
        setDoctors(data);
        setLoading(false);
      });
  }, []);

  const handleBook = async (docId: number) => {
    const date = new Date();
    date.setDate(date.getDate() + 1); // Tomorrow
    date.setHours(10, 0, 0, 0);

    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ doctorId: docId, date: date.toISOString() })
    });
    
    if (res.ok) {
      alert('Appointment booked and synced with Google Calendar!');
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Find a Doctor</h1>
          <p className="text-slate-500 mt-1">Book a consultation with our experts.</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium hover:bg-slate-50">Filter</button>
          <button className="px-4 py-2 bg-medical-primary text-white rounded-xl text-sm font-medium shadow-lg shadow-blue-100">My Bookings</button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          {loading ? (
            [1,2,3,4].map(i => <div key={i} className="h-64 bg-slate-200 animate-pulse rounded-3xl" />)
          ) : doctors.map((doc) => (
            <motion.div 
              whileHover={{ y: -5 }}
              key={doc.id} 
              onClick={() => setSelectedDoctor(doc)}
              className={`bg-white p-6 rounded-3xl border transition-all cursor-pointer ${
                selectedDoctor?.id === doc.id ? 'border-medical-primary ring-2 ring-blue-100' : 'border-slate-100'
              }`}
            >
              <div className="flex items-start gap-4 mb-6">
                <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400">
                  <User size={32} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900">{doc.name}</h3>
                  <p className="text-medical-primary text-sm font-medium">{doc.specialty}</p>
                </div>
              </div>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 text-slate-500 text-sm">
                  <MapPin size={16} />
                  <span>{doc.address}</span>
                </div>
              </div>

              <button 
                onClick={(e) => { e.stopPropagation(); handleBook(doc.id); }}
                className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
              >
                Book Appointment
              </button>
            </motion.div>
          ))}
        </div>

        <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden h-[600px] sticky top-6">
          {selectedDoctor ? (
            <div className="h-full flex flex-col">
              <div className="p-6 border-b border-slate-100">
                <h3 className="font-bold text-slate-900">Clinic Location</h3>
                <p className="text-sm text-slate-500">{selectedDoctor.address}</p>
              </div>
              <div className="flex-1 bg-slate-100 flex items-center justify-center text-slate-400 flex-col p-10 text-center">
                <MapPin size={48} className="mb-4 opacity-20" />
                <p className="text-sm font-medium">Google Maps Integration</p>
                <p className="text-xs mt-2">Map view for {selectedDoctor.name}'s clinic would render here using the Google Maps API Key.</p>
                <div className="mt-6 w-full h-40 bg-slate-200 rounded-2xl border-2 border-dashed border-slate-300 flex items-center justify-center">
                  <span className="text-[10px] uppercase tracking-widest font-bold">Map Placeholder</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400 p-10 text-center">
              <p className="text-sm font-medium">Select a doctor to view clinic location on map</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const MedicineReminders = () => {
  const [medicines, setMedicines] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Medicine Reminders</h1>
          <p className="text-slate-500 mt-1">Manage your prescriptions and schedules.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-6 py-3 bg-medical-primary text-white rounded-xl font-bold shadow-lg shadow-blue-100 hover:scale-105 transition-transform"
        >
          <Plus size={20} /> Add Medicine
        </button>
      </header>

      <div className="grid grid-cols-1 gap-4">
        {[
          { name: 'Amoxicillin', dosage: '500mg', freq: '3x Daily', remaining: '12 days left', color: 'blue' },
          { name: 'Vitamin D3', dosage: '2000 IU', freq: '1x Daily', remaining: 'Ongoing', color: 'emerald' },
          { name: 'Lisinopril', dosage: '10mg', freq: '1x Daily', remaining: '5 days left', color: 'rose' },
        ].map((med, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-6">
            <div className={`w-14 h-14 bg-${med.color}-50 text-${med.color}-600 rounded-2xl flex items-center justify-center`}>
              <Pill size={28} />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg text-slate-900">{med.name}</h3>
              <div className="flex gap-4 mt-1">
                <span className="text-sm text-slate-500 flex items-center gap-1"><Activity size={14}/> {med.dosage}</span>
                <span className="text-sm text-slate-500 flex items-center gap-1"><Clock size={14}/> {med.freq}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-slate-400">{med.remaining}</p>
              <button className="text-medical-primary text-sm font-bold mt-1">Edit Schedule</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Login = ({ onLogin }: any) => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
    const body = isRegister ? { name, email, password } : { email, password };
    
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    
    const data = await res.json();
    if (data.token) {
      onLogin(data.user, data.token);
    } else {
      alert(data.error);
    }
  };

  const handleGoogleLogin = async () => {
    const res = await fetch('/api/auth/google/url');
    const { url } = await res.json();
    window.open(url, 'google_login', 'width=500,height=600');
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        onLogin(event.data.user, event.data.token);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-md p-10 rounded-[40px] shadow-2xl shadow-slate-200 border border-slate-100"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 bg-medical-primary rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-200 mb-6">
            <Activity size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">HealthHub</h1>
          <p className="text-slate-500 mt-2 text-center">Your personal smart healthcare companion.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {isRegister && (
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Full Name</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                placeholder="John Doe"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
              placeholder="name@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
              placeholder="••••••••"
            />
          </div>

          <button className="w-full py-5 bg-medical-primary text-white rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-600 transition-all active:scale-[0.98]">
            {isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 flex items-center gap-4">
          <div className="flex-1 h-px bg-slate-100"></div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Or continue with</span>
          <div className="flex-1 h-px bg-slate-100"></div>
        </div>

        <button 
          onClick={handleGoogleLogin}
          className="w-full mt-6 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-50 transition-all"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
          Google Account
        </button>

        <div className="mt-8 pt-8 border-t border-slate-100 text-center">
          <p className="text-slate-500 text-sm">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}
            <button 
              onClick={() => setIsRegister(!isRegister)}
              className="ml-2 text-medical-primary font-bold hover:underline"
            >
              {isRegister ? 'Sign In' : 'Create One'}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default function App() {
  const { user, loading, login, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (loading) return null;

  if (!user) {
    return <Login onLogin={login} />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} logout={logout} user={user} />
      
      <main className="pl-20 md:pl-64 min-h-screen">
        <div className="max-w-6xl mx-auto p-6 md:p-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && <Dashboard />}
              {activeTab === 'appointments' && <Appointments />}
              {activeTab === 'medicines' && <MedicineReminders />}
              {activeTab === 'notifications' && (
                <div className="text-center py-20">
                  <Bell size={64} className="mx-auto text-slate-200 mb-4" />
                  <h2 className="text-xl font-bold text-slate-400">No new notifications</h2>
                </div>
              )}
              {activeTab === 'profile' && (
                <div className="bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm max-w-2xl">
                  <div className="flex items-center gap-6 mb-10">
                    <div className="w-24 h-24 bg-slate-100 rounded-3xl flex items-center justify-center text-slate-300">
                      <User size={48} />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-slate-900">{user.name}</h2>
                      <p className="text-slate-500">{user.email}</p>
                      <span className="inline-block mt-2 px-3 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded-full uppercase tracking-wider">
                        {user.role}
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    <h3 className="font-bold text-lg border-b border-slate-100 pb-2">Medical Profile</h3>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase">Blood Type</p>
                        <p className="font-semibold text-slate-800">O Positive</p>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase">Allergies</p>
                        <p className="font-semibold text-slate-800">Penicillin, Peanuts</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
