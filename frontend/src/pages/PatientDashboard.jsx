import { useState, useEffect } from 'react';
import api from '../api/axios';
import AiTriageCard from '../components/AiTriageCard';
import {
  Calendar, Clock, Stethoscope, FileText,
  CheckCircle2, AlertCircle, XCircle, PlusCircle
} from 'lucide-react';

const TIME_SLOTS = [
  '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM',
  '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM',
  '04:00 PM', '04:30 PM'
];

const PatientDashboard = () => {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [activeTab, setActiveTab] = useState('book');
  const [loading, setLoading] = useState(true);

  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('10:00 AM');
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const [docRes, appRes, presRes] = await Promise.all([
        api.get('/appointments/doctors'),
        api.get('/appointments'),
        api.get('/prescriptions'),
      ]);
      setDoctors(docRes.data);
      setAppointments(appRes.data);
      setPrescriptions(presRes.data);
      if (docRes.data.length > 0 && !selectedDoctor) {
        setSelectedDoctor(docRes.data[0].user._id);
      }
    } catch (err) {
      console.error('Error loading patient dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setSubmitting(true);
    try {
      await api.post('/appointments', {
        doctorId: selectedDoctor,
        appointmentDate,
        timeSlot,
        reason,
      });
      setMessage({ type: 'success', text: 'Appointment booked successfully!' });
      setReason('');
      fetchData();
      setActiveTab('appointments');
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to book appointment.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    try {
      await api.patch(`/appointments/${appointmentId}/status`, { status: 'cancelled' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not cancel appointment');
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading your health portal...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between scroll-reveal">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase">Available Specialists</p>
            <p className="text-3xl font-bold text-slate-800 mt-1">{doctors.length}</p>
          </div>
          <div className="bg-sky-50 text-sky-600 p-3 rounded-xl">
            <Stethoscope className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between scroll-reveal">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase">My Appointments</p>
            <p className="text-3xl font-bold text-teal-600 mt-1">{appointments.length}</p>
          </div>
          <div className="bg-teal-50 text-teal-600 p-3 rounded-xl">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between scroll-reveal">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase">My Prescriptions</p>
            <p className="text-3xl font-bold text-indigo-600 mt-1">{prescriptions.length}</p>
          </div>
          <div className="bg-indigo-50 text-indigo-600 p-3 rounded-xl">
            <FileText className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'book', label: 'Book Appointment', icon: PlusCircle },
          { id: 'appointments', label: `My Appointments (${appointments.length})`, icon: Calendar },
          { id: 'prescriptions', label: `Prescriptions (${prescriptions.length})`, icon: FileText },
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

      {activeTab === 'book' && (
        <div className="space-y-8 animate-page-enter">
          <AiTriageCard
            doctors={doctors}
            onSelectDoctor={(docId) => setSelectedDoctor(docId)}
            onPrefillReason={(text) => setReason(text)}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="text-lg font-bold text-slate-800">Select a Doctor</h2>
              {doctors.length === 0 ? (
                <div className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-500">
                  No doctors available yet. Ask the Hospital Admin to add doctors.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {doctors.map((doc) => {
                    const isSelected = selectedDoctor === doc.user._id;
                    return (
                      <div
                        key={doc._id}
                        onClick={() => setSelectedDoctor(doc.user._id)}
                        className={`p-5 rounded-2xl border transition cursor-pointer scroll-reveal ${
                          isSelected
                            ? 'bg-sky-50/70 border-sky-500 ring-2 ring-sky-200'
                            : 'bg-white border-slate-200 hover:border-sky-300'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-xs font-semibold bg-teal-100 text-teal-800 px-2.5 py-0.5 rounded-full">
                              {doc.department?.name || 'General'}
                            </span>
                            <h3 className="font-bold text-slate-800 text-base mt-2">
                              {doc.user.name}
                            </h3>
                            <p className="text-xs text-slate-500">{doc.specialization}</p>
                          </div>
                          <span className="font-bold text-sky-700 text-sm">
                            ₹{doc.consultationFee}
                          </span>
                        </div>
                        <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 flex justify-between">
                          <span>{doc.experienceYears} yrs exp.</span>
                          <span>{doc.availableDays?.join(', ') || 'Mon - Sat'}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                <h2 className="text-lg font-bold text-slate-800 mb-4">Schedule Visit</h2>

                {message.text && (
                  <div
                    className={`mb-4 p-3 rounded-xl text-sm flex items-center gap-2 ${
                      message.type === 'success'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    {message.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{message.text}</span>
                  </div>
                )}

                <form onSubmit={handleBookAppointment} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Appointment Date
                    </label>
                    <input
                      type="date"
                      required
                      min={new Date().toISOString().split('T')[0]}
                      value={appointmentDate}
                      onChange={(e) => setAppointmentDate(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Preferred Time Slot
                    </label>
                    <select
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Symptoms / Reason for Visit
                    </label>
                    <textarea
                      rows={3}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Briefly describe your symptoms..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !selectedDoctor}
                    className="w-full bg-sky-600 hover:bg-sky-700 text-white font-semibold py-2.5 rounded-xl transition disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? 'Booking...' : 'Confirm Appointment'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'appointments' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-page-enter">
          {appointments.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm">
              You have no appointments yet. Switch to "Book Appointment" to schedule one.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {appointments.map((app) => (
                <div
                  key={app._id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 scroll-reveal"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-bold text-slate-800">{app.doctor?.name}</span>
                      <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full">
                        {app.department?.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(app.appointmentDate).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {app.timeSlot}
                      </span>
                      <span>Fee: ₹{app.consultationFee} ({app.paymentStatus})</span>
                    </div>
                    {app.reason && (
                      <p className="text-xs text-slate-600 pt-1">Reason: {app.reason}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-semibold uppercase px-3 py-1 rounded-full ${
                        app.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : app.status === 'cancelled'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {app.status}
                    </span>

                    {app.status === 'scheduled' && (
                      <button
                        onClick={() => handleCancelAppointment(app._id)}
                        className="flex items-center gap-1 text-xs font-medium text-rose-600 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" /> Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'prescriptions' && (
        <div className="space-y-4 animate-page-enter">
          {prescriptions.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500 text-sm">
              No prescriptions issued yet. Once a doctor completes your consultation, your digital prescription will appear here.
            </div>
          ) : (
            prescriptions.map((pres) => (
              <div
                key={pres._id}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 scroll-reveal"
              >
                <div className="flex flex-wrap items-center justify-between border-b border-slate-100 pb-3 gap-2">
                  <div>
                    <p className="text-xs text-slate-400">Prescribed By</p>
                    <p className="font-bold text-slate-800">{pres.doctor?.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">Diagnosis</p>
                    <p className="font-semibold text-sky-700">{pres.diagnosis}</p>
                  </div>
                </div>

                {pres.medicines?.length > 0 && (
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-500 mb-2">Medications</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {pres.medicines.map((med, idx) => (
                        <div key={idx} className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs">
                          <p className="font-bold text-slate-800">{med.name} ({med.dosage})</p>
                          <p className="text-slate-500 mt-0.5">{med.frequency} • {med.duration}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {pres.labTestsRecommended?.length > 0 && (
                  <p className="text-xs text-slate-600">
                    <span className="font-semibold">Recommended Lab Tests:</span>{' '}
                    {pres.labTestsRecommended.join(', ')}
                  </p>
                )}

                {pres.notes && (
                  <p className="text-xs text-slate-600 bg-amber-50/70 p-3 rounded-xl border border-amber-100">
                    <span className="font-semibold">Doctor's Advice:</span> {pres.notes}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default PatientDashboard;

