import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RevealOnScroll from '../components/RevealOnScroll';
import {
  Activity, HeartPulse, Brain, Bone, Baby,
  Stethoscope, CalendarCheck, ShieldCheck, ArrowRight, Phone, MapPin
} from 'lucide-react';

const Home = () => {
  const { user } = useAuth();

  const departments = [
    { icon: HeartPulse, name: 'Cardiology', desc: 'Comprehensive heart care, ECG, and preventive cardiology.' },
    { icon: Brain, name: 'Neurology', desc: 'Advanced diagnosis and care for brain and nervous disorders.' },
    { icon: Bone, name: 'Orthopedics', desc: 'Joint replacement, sports injury, and spine rehabilitation.' },
    { icon: Baby, name: 'Pediatrics', desc: 'Dedicated neonatal, infant, and adolescent healthcare.' },
  ];

  const services = [
    {
      icon: CalendarCheck,
      title: 'Online OPD Booking',
      desc: 'Skip waiting queues by booking confirmed time slots with your preferred specialist.',
      color: 'text-sky-600',
    },
    {
      icon: Stethoscope,
      title: 'Digital E-Prescriptions',
      desc: 'Access your diagnosis, prescribed medications, and lab test advice anytime from your portal.',
      color: 'text-teal-600',
    },
    {
      icon: ShieldCheck,
      title: 'Allergy-Safe Records',
      desc: 'Your blood group, medical history, and allergies are automatically flagged for your doctor.',
      color: 'text-indigo-600',
    },
  ];

  return (
    <div className="bg-white text-slate-800">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sky-50/90 via-indigo-50/30 to-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column */}
          <RevealOnScroll className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 bg-rose-100/80 text-rose-800 text-xs font-semibold px-3.5 py-1.5 rounded-full">
              <ShieldCheck className="w-4 h-4 text-rose-600" />
              Trusted Multi-Specialty Care • Bengaluru
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-800 tracking-tight leading-[1.15]">
              Modern Healthcare <br />
              Built Around <br />
              <span className="text-sky-600">Every Patient</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-lg">
              CURASYS connects you directly with leading specialists, instant slot booking,
              and digital health records—making hospital visits seamless and stress-free.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={user ? `/${user.role}` : '/register'}
                className="group inline-flex items-center gap-2 bg-rose-100 hover:bg-rose-200 text-rose-900 font-semibold px-7 py-3.5 rounded-full transition-all duration-300 hover:-translate-y-0.5 shadow-xs"
              >
                {user ? 'Open My Portal' : 'Book an Appointment'}
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              <a
                href="#departments"
                className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 font-semibold px-7 py-3.5 rounded-full border border-slate-300 transition-all duration-300 hover:-translate-y-0.5"
              >
                Explore Departments
              </a>
            </div>
          </RevealOnScroll>

          {/* Right Column: Visual Card */}
          <RevealOnScroll delay={200} className="lg:col-span-6 relative flex justify-center">
            <div className="hidden sm:block absolute -top-6 right-4 w-44 h-28 bg-rose-200/70 rounded-3xl animate-pulse"></div>
            <div className="hidden sm:block absolute -bottom-6 left-4 w-48 h-24 bg-sky-200/60 rounded-3xl"></div>

            <div className="relative z-10 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-slate-900 via-sky-950 to-teal-900 p-8 text-white border border-sky-800/40 transition-transform duration-500 hover:scale-[1.02]">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2.5">
                  <div className="bg-sky-500/20 border border-sky-400/30 p-2.5 rounded-xl">
                    <Activity className="w-6 h-6 text-sky-300" />
                  </div>
                  <div>
                    <p className="font-bold text-base tracking-wide">CURASYS CARE NETWORK</p>
                    <p className="text-xs text-sky-300">24/7 Digital Outpatient & Diagnostics</p>
                  </div>
                </div>
                <span className="text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3 py-1 rounded-full font-medium">
                  OPD Open
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 my-6">
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/10 hover:bg-white/15 transition">
                  <CalendarCheck className="w-6 h-6 text-sky-300 mb-2" />
                  <p className="font-semibold text-sm">Instant Appointments</p>
                  <p className="text-xs text-slate-300 mt-1">Choose your doctor & time slot online</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/10 hover:bg-white/15 transition">
                  <Stethoscope className="w-6 h-6 text-teal-300 mb-2" />
                  <p className="font-semibold text-sm">Digital Prescriptions</p>
                  <p className="text-xs text-slate-300 mt-1">Access medical history & lab advice anytime</p>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-sky-200">
                <span>Basavanagudi, Bengaluru</span>
                <span>Emergency: +91 80 2662 2130</span>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Departments Section */}
      <section id="departments" className="max-w-7xl mx-auto px-6 lg:px-12 py-20">
        <RevealOnScroll className="text-center max-w-xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-slate-800">Centers of Excellence</h2>
          <p className="text-slate-500 mt-2 text-sm sm:text-base">
            Specialized clinical departments staffed by experienced doctors.
          </p>
        </RevealOnScroll>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {departments.map((dept, i) => (
            <RevealOnScroll key={i} delay={i * 120}>
              <div className="h-full p-6 rounded-2xl border border-slate-200/80 bg-white hover:shadow-lg hover:border-sky-200 transition-all duration-300 hover:-translate-y-1.5">
                <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mb-4">
                  <dept.icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-800 text-lg">{dept.name}</h3>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed">{dept.desc}</p>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* Care Services Section */}
      <section id="services" className="bg-slate-50/70 border-y border-slate-100 py-20 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto">
          <RevealOnScroll className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-slate-800">Patient Care Services</h2>
            <p className="text-slate-500 mt-2 text-sm sm:text-base">
              End-to-end digital healthcare designed for speed, safety, and convenience.
            </p>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {services.map((srv, idx) => (
              <RevealOnScroll key={idx} delay={idx * 150}>
                <div className="h-full bg-white p-7 rounded-2xl border border-slate-200/80 hover:shadow-lg transition-all duration-300 hover:-translate-y-1.5">
                  <srv.icon className={`w-8 h-8 ${srv.color} mb-4`} />
                  <h3 className="font-bold text-slate-800 text-lg">{srv.title}</h3>
                  <p className="text-sm text-slate-500 mt-2 leading-relaxed">{srv.desc}</p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-slate-900 text-slate-400 py-10 px-6 lg:px-12 text-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-white font-bold text-lg">
            <Activity className="w-5 h-5 text-sky-400" /> CURASYS Hospital
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-sky-400" /> Bull Temple Road, Bengaluru
            </span>
            <span className="flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-sky-400" /> +91 80 2662 2130
            </span>
            <Link to="/login" className="text-slate-300 hover:text-white underline">
              Staff & Doctor Portal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
