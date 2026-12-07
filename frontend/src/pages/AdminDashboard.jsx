import { useState, useEffect } from 'react';
import api from '../api/axios';
import {
  Users, Stethoscope, Building2, UserPlus,
  PlusCircle, CheckCircle2, AlertCircle, Shield
} from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalDoctors: 0,
    totalStaff: 0,
    totalPatients: 0,
    totalDepartments: 0,
  });
  const [departments, setDepartments] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [activeTab, setActiveTab] = useState('staff');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [deptName, setDeptName] = useState('');
  const [deptDesc, setDeptDesc] = useState('');

  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'doctor',
    department: '',
    specialization: '',
    consultationFee: '',
    experienceYears: '',
    availableDays: ['Monday', 'Wednesday', 'Friday'],
  });

  const fetchAdminData = async () => {
    try {
      const [statsRes, deptRes, staffRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/departments'),
        api.get('/admin/staff'),
      ]);
      setStats(statsRes.data);
      setDepartments(deptRes.data);
      setStaffList(staffRes.data);
      if (deptRes.data.length > 0 && !staffForm.department) {
        setStaffForm((prev) => ({ ...prev, department: deptRes.data[0]._id }));
      }
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      await api.post('/admin/departments', { name: deptName, description: deptDesc });
      setMessage({ type: 'success', text: `Department "${deptName}" created!` });
      setDeptName('');
      setDeptDesc('');
      fetchAdminData();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to create department',
      });
    }
  };

  const toggleDay = (day) => {
    setStaffForm((prev) => ({
      ...prev,
      availableDays: prev.availableDays.includes(day)
        ? prev.availableDays.filter((d) => d !== day)
        : [...prev.availableDays, day],
    }));
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      const payload = {
        name: staffForm.name,
        email: staffForm.email,
        password: staffForm.password,
        phone: staffForm.phone,
        role: staffForm.role,
      };

      if (staffForm.role === 'doctor') {
        payload.department = staffForm.department;
        payload.specialization = staffForm.specialization;
        payload.consultationFee = Number(staffForm.consultationFee);
        payload.experienceYears = Number(staffForm.experienceYears || 0);
        payload.availableDays = staffForm.availableDays;
      }

      await api.post('/admin/staff', payload);
      setMessage({ type: 'success', text: `${staffForm.role.toUpperCase()} account created!` });
      setStaffForm({
        ...staffForm,
        name: '',
        email: '',
        password: '',
        phone: '',
        specialization: '',
        consultationFee: '',
        experienceYears: '',
      });
      fetchAdminData();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to create staff account',
      });
    }
  };

  const handleToggleStatus = async (userId) => {
    try {
      await api.patch(`/admin/staff/${userId}/status`);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not update status');
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading Admin Control Center...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { label: 'Active Doctors', value: stats.totalDoctors, icon: Stethoscope, color: 'bg-sky-50 text-sky-600' },
          { label: 'Front-Desk Staff', value: stats.totalStaff, icon: Shield, color: 'bg-teal-50 text-teal-600' },
          { label: 'Registered Patients', value: stats.totalPatients, icon: Users, color: 'bg-indigo-50 text-indigo-600' },
          { label: 'Departments', value: stats.totalDepartments, icon: Building2, color: 'bg-amber-50 text-amber-600' },
        ].map((card, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between scroll-reveal">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">{card.label}</p>
              <p className="text-3xl font-bold text-slate-800 mt-1">{card.value}</p>
            </div>
            <div className={`p-3 rounded-xl ${card.color}`}>
              <card.icon className="w-6 h-6" />
            </div>
          </div>
        ))}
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
        <button
          onClick={() => setActiveTab('staff')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
            activeTab === 'staff'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <UserPlus className="w-4 h-4" /> Manage Staff & Doctors
        </button>
        <button
          onClick={() => setActiveTab('departments')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
            activeTab === 'departments'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Building2 className="w-4 h-4" /> Hospital Departments
        </button>
      </div>

      {activeTab === 'staff' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-page-enter">
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Onboard Doctor / Staff</h2>
            <form onSubmit={handleCreateStaff} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Role</label>
                <select
                  value={staffForm.role}
                  onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-sky-500"
                >
                  <option value="doctor">Doctor</option>
                  <option value="staff">Front-Desk Staff (Receptionist)</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <input
                type="text"
                required
                placeholder="Full Name (e.g., Dr. Vikram Menon)"
                value={staffForm.name}
                onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-sky-500"
              />

              <input
                type="email"
                required
                placeholder="Email Address"
                value={staffForm.email}
                onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-sky-500"
              />

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="password"
                  required
                  placeholder="Temp Password"
                  value={staffForm.password}
                  onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-sky-500"
                />
                <input
                  type="tel"
                  maxLength={10}
                  placeholder="10-digit Mobile"
                  value={staffForm.phone}
                  onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              {staffForm.role === 'doctor' && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Department</label>
                    <select
                      required
                      value={staffForm.department}                      onChange={(e) => setStaffForm({ ...staffForm, department: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-sky-500"
                    >
                      <option value="">Select Department</option>
                      {departments.map((d) => (
                        <option key={d._id} value={d._id}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  <input
                    type="text"
                    required
                    placeholder="Specialization (e.g., Neurologist)"
                    value={staffForm.specialization}
                    onChange={(e) => setStaffForm({ ...staffForm, specialization: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-sky-500"
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      required
                      min={0}
                      placeholder="Fee (₹)"
                      value={staffForm.consultationFee}
                      onChange={(e) => setStaffForm({ ...staffForm, consultationFee: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-sky-500"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Experience (yrs)"
                      value={staffForm.experienceYears}
                      onChange={(e) => setStaffForm({ ...staffForm, experienceYears: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Available Days</label>
                    <div className="flex flex-wrap gap-1.5">
                      {DAYS.map((day) => {
                        const active = staffForm.availableDays.includes(day);
                        return (
                          <button
                            type="button"
                            key={day}
                            onClick={() => toggleDay(day)}
                            className={`text-xs px-2.5 py-1 rounded-lg border cursor-pointer ${
                              active
                                ? 'bg-teal-600 text-white border-teal-600'
                                : 'bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                          >
                            {day.slice(0, 3)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-sky-600 hover:bg-sky-700 text-white font-semibold py-2.5 rounded-xl transition cursor-pointer"
              >
                Create Account
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Hospital Staff Directory</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {staffList.map((member) => (
                <div key={member._id} className="p-4 flex items-center justify-between gap-4 scroll-reveal">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-800 text-sm">{member.name}</p>
                      <span className="text-[11px] uppercase font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                        {member.role}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">{member.email} {member.phone && `• ${member.phone}`}</p>
                  </div>
                  <button
                    onClick={() => handleToggleStatus(member._id)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer ${
                      member.isActive
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-rose-50 hover:text-rose-700'
                        : 'bg-rose-50 text-rose-700 hover:bg-emerald-50 hover:text-emerald-700'
                    }`}
                  >
                    {member.isActive ? 'Active (Click to Disable)' : 'Inactive (Click to Enable)'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'departments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-page-enter">
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Add Hospital Department</h2>
            <form onSubmit={handleCreateDepartment} className="space-y-4">
              <input
                type="text"
                required
                placeholder="Department Name (e.g., Neurology)"
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-sky-500"
              />
              <textarea
                rows={3}
                placeholder="Department description..."
                value={deptDesc}
                onChange={(e) => setDeptDesc(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-sky-500"
              />
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold py-2.5 rounded-xl transition cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" /> Create Department
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
            {departments.map((dept) => (
              <div key={dept._id} className="bg-white p-5 rounded-2xl border border-slate-200 scroll-reveal">
                <h3 className="font-bold text-slate-800">{dept.name}</h3>
                <p className="text-xs text-slate-500 mt-1">{dept.description || 'Clinical department'}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

