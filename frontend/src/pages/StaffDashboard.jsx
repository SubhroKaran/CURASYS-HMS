import { useState, useEffect } from 'react';
import api from '../api/axios';
import {
  Calendar, UserPlus, CheckCircle2, AlertCircle,
  Search, CreditCard, UserCheck, PlusCircle
} from 'lucide-react';

const TIME_SLOTS = [
  '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM',
  '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM',
  '04:00 PM', '04:30 PM'
];

const StaffDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [activeTab, setActiveTab] = useState('queue');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [patientForm, setPatientForm] = useState({
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: 'Male',
    bloodGroup: 'O+',
    address: '',
  });

  const [bookingForm, setBookingForm] = useState({
    patientId: '',
    doctorId: '',
    appointmentDate: '',
    timeSlot: '10:00 AM',
    reason: '',
  });

  const fetchFrontDeskData = async () => {
    try {
      const [appRes, patRes, docRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/staff/patients'),
        api.get('/appointments/doctors'),
      ]);
      setAppointments(appRes.data);
      setPatients(patRes.data);
      setDoctors(docRes.data);

      if (patRes.data.length > 0 && !bookingForm.patientId) {
        setBookingForm((prev) => ({ ...prev, patientId: patRes.data[0]._id }));
      }
      if (docRes.data.length > 0 && !bookingForm.doctorId) {
        setBookingForm((prev) => ({ ...prev, doctorId: docRes.data[0].user._id }));
      }
    } catch (err) {
      console.error('Error loading front-desk data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFrontDeskData();
  }, []);

  const handleUpdateAppointment = async (id, payload) => {
    try {
      await api.patch(`/appointments/${id}/status`, payload);
      fetchFrontDeskData();
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    }
  };

  const handleRegisterWalkIn = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      const { data } = await api.post('/staff/patients', patientForm);
      setMessage({ type: 'success', text: `Walk-in patient ${data.patient.name} registered!` });
      setPatientForm({
        name: '', email: '', phone: '', dateOfBirth: '',
        gender: 'Male', bloodGroup: 'O+', address: ''
      });
      fetchFrontDeskData();
      setBookingForm((prev) => ({ ...prev, patientId: data.patient._id }));
      setActiveTab('book');
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to register walk-in patient',
      });
    }
  };

  const handleBookForPatient = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      await api.post('/appointments', bookingForm);
      setMessage({ type: 'success', text: 'Appointment scheduled for patient!' });
      setBookingForm((prev) => ({ ...prev, reason: '' }));
      fetchFrontDeskData();
      setActiveTab('queue');
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Booking failed',
      });
    }
  };

  const filteredPatients = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.phone && p.phone.includes(searchQuery))
  );

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading Reception Desk...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Reception & Front-Desk Operations</h1>
        <p className="text-sm text-slate-500">Manage OPD check-ins, consultation billing, and walk-in patient registrations</p>
      </div>

      {message.text && (
        <div
          className={`p-4 rounded-xl text-sm flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}
        >
          {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{message.text}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'queue', label: `OPD Queue & Billing (${appointments.length})`, icon: Calendar },
          { id: 'book', label: 'Book Appointment', icon: PlusCircle },
          { id: 'walkin', label: 'Register Walk-In Patient', icon: UserPlus },
          { id: 'patients', label: `Patient Directory (${patients.length})`, icon: Search },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
              activeTab === tab.id
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'queue' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-page-enter">
          {appointments.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm">No appointments scheduled yet.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {appointments.map((app) => (
                <div key={app._id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 scroll-reveal">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800">{app.patient?.name}</span>
                      <span className="text-xs text-slate-400">→</span>
                      <span className="font-semibold text-sky-700 text-sm">{app.doctor?.name}</span>
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                        {app.department?.name}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {new Date(app.appointmentDate).toLocaleDateString()} at {app.timeSlot} • Fee: ₹{app.consultationFee}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {app.paymentStatus === 'pending' ? (
                      <button
                        onClick={() => handleUpdateAppointment(app._id, { paymentStatus: 'paid' })}
                        className="flex items-center gap-1 text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 px-3 py-1.5 rounded-lg cursor-pointer"
                      >
                        <CreditCard className="w-3.5 h-3.5" /> Mark Paid (₹{app.consultationFee})
                      </button>
                    ) : (
                      <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg">
                        Paid
                      </span>
                    )}

                    {app.status === 'scheduled' && (
                      <button
                        onClick={() => handleUpdateAppointment(app._id, { status: 'checked-in' })}
                        className="flex items-center gap-1 text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 px-3 py-1.5 rounded-lg cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5" /> Check-In Patient
                      </button>
                    )}

                    <span className="text-xs font-bold uppercase bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg">
                      {app.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'book' && (
        <div className="max-w-xl bg-white p-6 rounded-2xl border border-slate-200 shadow-xs animate-page-enter">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Schedule OPD Appointment</h2>
          <form onSubmit={handleBookForPatient} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Select Patient</label>
              <select
                required
                value={bookingForm.patientId}
                onChange={(e) => setBookingForm({ ...bookingForm, patientId: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
              >
                <option value="">Choose Patient</option>
                {patients.map((p) => (
                  <option key={p._id} value={p._id}>{p.name} ({p.phone || p.email})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Select Doctor</label>
              <select
                required
                value={bookingForm.doctorId}
                onChange={(e) => setBookingForm({ ...bookingForm, doctorId: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
              >
                <option value="">Choose Doctor</option>                {doctors.map((d) => (
                  <option key={d._id} value={d.user._id}>
                    {d.user.name} — {d.department?.name} (₹{d.consultationFee})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={bookingForm.appointmentDate}
                  onChange={(e) => setBookingForm({ ...bookingForm, appointmentDate: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Time Slot</label>
                <select
                  value={bookingForm.timeSlot}
                  onChange={(e) => setBookingForm({ ...bookingForm, timeSlot: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                >
                  {TIME_SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <input
              type="text"
              placeholder="Reason for visit..."
              value={bookingForm.reason}
              onChange={(e) => setBookingForm({ ...bookingForm, reason: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />

            <button
              type="submit"
              className="w-full bg-sky-600 hover:bg-sky-700 text-white font-semibold py-2.5 rounded-xl transition cursor-pointer"
            >
              Confirm Booking
            </button>
          </form>
        </div>
      )}

      {activeTab === 'walkin' && (
        <div className="max-w-xl bg-white p-6 rounded-2xl border border-slate-200 shadow-xs animate-page-enter">
          <h2 className="text-lg font-bold text-slate-800 mb-1">Walk-In Patient Registration</h2>
          <p className="text-xs text-slate-500 mb-4">Default login password will be set to the patient's 10-digit mobile number.</p>
          <form onSubmit={handleRegisterWalkIn} className="space-y-3.5">
            <input
              type="text"
              required
              placeholder="Patient Full Name"
              value={patientForm.name}
              onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="email"
                required
                placeholder="Email Address"
                value={patientForm.email}
                onChange={(e) => setPatientForm({ ...patientForm, email: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
              />
              <input
                type="tel"
                required
                maxLength={10}
                placeholder="10-digit Mobile"
                value={patientForm.phone}
                onChange={(e) => setPatientForm({ ...patientForm, phone: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <input
                type="date"
                required
                value={patientForm.dateOfBirth}
                onChange={(e) => setPatientForm({ ...patientForm, dateOfBirth: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
              />
              <select
                value={patientForm.gender}
                onChange={(e) => setPatientForm({ ...patientForm, gender: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              <select
                value={patientForm.bloodGroup}
                onChange={(e) => setPatientForm({ ...patientForm, bloodGroup: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
              >
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              placeholder="Address"
              value={patientForm.address}
              onChange={(e) => setPatientForm({ ...patientForm, address: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <button
              type="submit"
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2.5 rounded-xl transition cursor-pointer"
            >
              Register & Proceed to Booking
            </button>
          </form>
        </div>
      )}

      {activeTab === 'patients' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-page-enter">
          <div className="p-4 border-b border-slate-100">
            <input
              type="text"
              placeholder="Search patient by name, email, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full max-w-md px-3.5 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <div className="divide-y divide-slate-100">
            {filteredPatients.map((pat) => (
              <div key={pat._id} className="p-4 flex items-center justify-between text-sm">
                <div>
                  <p className="font-bold text-slate-800">{pat.name}</p>
                  <p className="text-xs text-slate-500">{pat.email} • {pat.phone}</p>
                </div>
                <span className="text-xs text-slate-400">
                  Registered: {new Date(pat.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffDashboard;

