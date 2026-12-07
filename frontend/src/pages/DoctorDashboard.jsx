import { useState, useEffect } from 'react';
import api from '../api/axios';
import {
  Calendar, Clock, AlertTriangle, FileText,
  Plus, Trash2, CheckCircle2, AlertCircle, User, Sparkles
} from 'lucide-react';

const DoctorDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [patientHistory, setPatientHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [diagnosis, setDiagnosis] = useState('');
  const [medicines, setMedicines] = useState([
    { name: '', dosage: '', frequency: '1-0-1 after food', duration: '5 days' }
  ]);
  const [labTests, setLabTests] = useState('');
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchAppointments = async () => {
    try {
      const { data } = await api.get('/appointments');
      setAppointments(data);
    } catch (err) {
      console.error('Error loading doctor queue:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleSelectAppointment = async (app) => {
    setSelectedApp(app);
    setMessage({ type: '', text: '' });
    setPatientHistory(null);
    try {
      const { data } = await api.get(`/prescriptions/patient-history/${app.patient._id}`);
      setPatientHistory(data);
    } catch (err) {
      console.error('Could not fetch patient history:', err);
    }
  };

  const handleAiClinicalAssist = async () => {
    if (!selectedApp) return;
    setAiLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const { data } = await api.post('/ai/clinical-assist', {
        symptoms: selectedApp.reason || 'General medical checkup',
        allergies: patientHistory?.profile?.allergies || [],
        gender: patientHistory?.profile?.gender,
        bloodGroup: patientHistory?.profile?.bloodGroup,
      });

      setDiagnosis(data.suggestedDiagnosis || '');
      if (data.suggestedMedicines?.length > 0) {
        setMedicines(data.suggestedMedicines);
      }
      if (data.recommendedLabTests?.length > 0) {
        setLabTests(data.recommendedLabTests.join(', '));
      }
      setNotes(data.clinicalNotes || '');
      setMessage({
        type: 'success',
        text: 'AI Co-Pilot populated allergy-safe draft suggestions. Review and edit before issuing.',
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'AI Clinical Assist failed',
      });
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddMedicine = () => {
    setMedicines([...medicines, { name: '', dosage: '', frequency: '1-0-1 after food', duration: '5 days' }]);
  };

  const handleRemoveMedicine = (index) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleMedicineChange = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const handleSubmitPrescription = async (e) => {
    e.preventDefault();
    if (!selectedApp) return;
    setSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const validMeds = medicines.filter((m) => m.name.trim() !== '');
      await api.post('/prescriptions', {
        appointmentId: selectedApp._id,
        diagnosis,
        medicines: validMeds,
        labTestsRecommended: labTests ? labTests.split(',').map((t) => t.trim()).filter(Boolean) : [],
        notes,
        followUpDate: followUpDate || undefined,
      });

      setMessage({ type: 'success', text: 'Prescription submitted & appointment completed!' });
      setDiagnosis('');
      setMedicines([{ name: '', dosage: '', frequency: '1-0-1 after food', duration: '5 days' }]);
      setLabTests('');
      setNotes('');
      setFollowUpDate('');
      setSelectedApp(null);
      fetchAppointments();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to submit prescription',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading Doctor Workstation...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Doctor Consultation Workstation</h1>
          <p className="text-sm text-slate-500">Select a patient from your OPD queue to review allergies and write prescriptions</p>
        </div>
        <div className="flex gap-3 text-xs font-semibold">
          <span className="bg-amber-100 text-amber-800 px-3 py-1.5 rounded-full">
            Pending: {appointments.filter((a) => ['scheduled', 'checked-in'].includes(a.status)).length}
          </span>
          <span className="bg-emerald-100 text-emerald-800 px-3 py-1.5 rounded-full">
            Completed: {appointments.filter((a) => a.status === 'completed').length}
          </span>
        </div>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Patient Queue</h2>
          {appointments.length === 0 ? (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-500">
              No appointments assigned to you yet.
            </div>
          ) : (
            appointments.map((app) => {
              const isSelected = selectedApp?._id === app._id;
              return (
                <div
                  key={app._id}
                  onClick={() => handleSelectAppointment(app)}
                  className={`p-4 rounded-2xl border transition cursor-pointer scroll-reveal ${
                    isSelected
                      ? 'bg-sky-50/80 border-sky-500 ring-2 ring-sky-200'
                      : 'bg-white border-slate-200 hover:border-sky-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-slate-800">{app.patient?.name}</p>
                    <span
                      className={`text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full ${
                        app.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : app.status === 'checked-in'
                          ? 'bg-sky-100 text-sky-800'
                          : app.status === 'cancelled'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-1.5">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(app.appointmentDate).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {app.timeSlot}
                    </span>
                  </div>
                  {app.reason && (
                    <p className="text-xs text-slate-600 mt-2 bg-slate-50 p-2 rounded-lg">
                      Chief Complaint: {app.reason}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="lg:col-span-7">
          {!selectedApp ? (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
              <FileText className="w-10 h-10 mx-auto mb-3 opacity-50" />
              <p className="text-sm">Click on an appointment on the left to inspect patient history & prescribe.</p>
            </div>
          ) : (
            <div className="space-y-6 animate-page-enter">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <User className="w-5 h-5 text-sky-600" />
                    <div>
                      <h3 className="font-bold text-slate-800">{selectedApp.patient?.name}</h3>
                      <p className="text-xs text-slate-500">
                        {patientHistory?.profile?.gender} • Blood Group:{' '}
                        <span className="font-bold text-rose-600">
                          {patientHistory?.profile?.bloodGroup || 'N/A'}
                        </span>
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-500">{selectedApp.patient?.phone}</span>
                </div>

                {patientHistory?.profile?.allergies?.length > 0 ? (                  <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Allergy Alert: {patientHistory.profile.allergies.join(', ')}</span>
                  </div>
                ) : (
                  <p className="text-xs text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg">
                    No known drug allergies reported.
                  </p>
                )}
              </div>

              {selectedApp.status === 'completed' ? (
                <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl text-emerald-800 text-sm font-medium">
                  This consultation is already completed and its digital prescription has been issued.
                </div>
              ) : (
                <form onSubmit={handleSubmitPrescription} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-slate-800">Write E-Prescription</h3>
                    <button
                      type="button"
                      onClick={handleAiClinicalAssist}
                      disabled={aiLoading}
                      className="inline-flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold px-3.5 py-1.5 rounded-xl transition cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {aiLoading ? 'Analyzing Allergies & Symptoms...' : 'AI Clinical Co-Pilot'}
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Diagnosis *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Acute Viral Pharyngitis / Mild Hypertension"
                      value={diagnosis}
                      onChange={(e) => setDiagnosis(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-slate-600">Medications</label>
                      <button
                        type="button"
                        onClick={handleAddMedicine}
                        className="text-xs font-semibold text-sky-600 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Medicine
                      </button>
                    </div>

                    {medicines.map((med, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2.5 rounded-xl">
                        <input
                          type="text"
                          placeholder="Medicine Name"
                          value={med.name}
                          onChange={(e) => handleMedicineChange(idx, 'name', e.target.value)}
                          className="col-span-4 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Dosage (500mg)"
                          value={med.dosage}
                          onChange={(e) => handleMedicineChange(idx, 'dosage', e.target.value)}
                          className="col-span-3 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                        />
                        <input
                          type="text"
                          placeholder="1-0-1"
                          value={med.frequency}
                          onChange={(e) => handleMedicineChange(idx, 'frequency', e.target.value)}
                          className="col-span-2 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                        />
                        <input
                          type="text"
                          placeholder="5 days"
                          value={med.duration}
                          onChange={(e) => handleMedicineChange(idx, 'duration', e.target.value)}
                          className="col-span-2 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                        />
                        {medicines.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveMedicine(idx)}
                            className="col-span-1 text-rose-500 hover:text-rose-700 flex justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Lab Tests (comma-separated)
                      </label>
                      <input
                        type="text"
                        placeholder="CBC, ECG, Lipid Profile"
                        value={labTests}
                        onChange={(e) => setLabTests(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Follow-Up Date</label>
                      <input
                        type="date"
                        value={followUpDate}
                        onChange={(e) => setFollowUpDate(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Clinical Advice / Notes</label>
                    <textarea
                      rows={2}
                      placeholder="Rest, hydration, dietary instructions..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2.5 rounded-xl transition cursor-pointer"
                  >
                    {submitting ? 'Submitting...' : 'Issue Prescription & Complete Visit'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;

