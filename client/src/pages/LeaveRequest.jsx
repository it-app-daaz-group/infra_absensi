import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Check, X, Calendar } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const leaveSchema = z.object({
  leave_type: z.string().min(1, 'Tipe cuti wajib dipilih'),
  start_date: z.string().min(1, 'Tanggal mulai wajib diisi'),
  end_date: z.string().min(1, 'Tanggal selesai wajib diisi'),
  reason: z.string().min(1, 'Alasan wajib diisi'),
});

const LeaveRequest = () => {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isAdmin = user?.role === 'admin' || user?.role === 'hr';

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(leaveSchema),
  });

  const fetchLeaves = async () => {
    try {
      const endpoint = isAdmin ? '/leaves' : `/leaves/my?employeeId=${user.employeeId}`;
      const response = await api.get(endpoint);
      setLeaves(response.data);
    } catch (error) {
      console.error('Error fetching leaves:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchLeaves();
  }, [user]);

  const onSubmit = async (data) => {
    try {
      await api.post('/leaves', {
        ...data,
        employee_id: user.employeeId
      });
      alert('Pengajuan berhasil dikirim');
      setIsModalOpen(false);
      reset();
      fetchLeaves();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal mengirim pengajuan');
    }
  };

  const handleStatusUpdate = async (id, status) => {
    if (!window.confirm(`Apakah Anda yakin ingin mengubah status menjadi ${status}?`)) return;

    try {
      await api.put(`/leaves/${id}/status`, { status });
      fetchLeaves();
    } catch (error) {
      alert('Gagal mengupdate status');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
            {isAdmin ? 'Persetujuan Cuti/Izin' : 'Pengajuan Cuti/Izin'}
        </h1>
        {!isAdmin && (
            <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
            >
            <Plus size={18} className="mr-2" />
            Ajukan Cuti
            </button>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {isAdmin && <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama Karyawan</th>}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipe</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tanggal</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Alasan</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              {isAdmin && <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
                <tr><td colSpan="6" className="text-center py-4">Loading...</td></tr>
            ) : leaves.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-4">Belum ada data pengajuan</td></tr>
            ) : leaves.map((leave) => (
              <tr key={leave.id}>
                {isAdmin && (
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{leave.Employee?.full_name}</div>
                        <div className="text-sm text-gray-500">{leave.Employee?.position}</div>
                    </td>
                )}
                <td className="px-6 py-4 whitespace-nowrap capitalize">{leave.leave_type.replace('_', ' ')}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {leave.start_date} s/d {leave.end_date}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{leave.reason}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                    ${leave.status === 'approved' ? 'bg-green-100 text-green-800' : 
                      leave.status === 'rejected' ? 'bg-red-100 text-red-800' : 
                      'bg-yellow-100 text-yellow-800'}`}>
                    {leave.status.toUpperCase()}
                  </span>
                </td>
                {isAdmin && leave.status === 'pending' && (
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button 
                        onClick={() => handleStatusUpdate(leave.id, 'approved')}
                        className="text-green-600 hover:text-green-900 mr-3"
                        title="Approve"
                    >
                        <Check size={20} />
                    </button>
                    <button 
                        onClick={() => handleStatusUpdate(leave.id, 'rejected')}
                        className="text-red-600 hover:text-red-900"
                        title="Reject"
                    >
                        <X size={20} />
                    </button>
                  </td>
                )}
                {isAdmin && leave.status !== 'pending' && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">-</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <h2 className="text-xl font-bold mb-4">Form Pengajuan Cuti/Izin</h2>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Tipe Pengajuan</label>
                        <select {...register('leave_type')} className="w-full border p-2 rounded">
                            <option value="">Pilih Tipe</option>
                            <option value="sakit">Sakit</option>
                            <option value="izin">Izin</option>
                            <option value="cuti_tahunan">Cuti Tahunan</option>
                            <option value="lainnya">Lainnya</option>
                        </select>
                        {errors.leave_type && <span className="text-red-500 text-xs">{errors.leave_type.message}</span>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Dari Tanggal</label>
                            <input type="date" {...register('start_date')} className="w-full border p-2 rounded" />
                            {errors.start_date && <span className="text-red-500 text-xs">{errors.start_date.message}</span>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Sampai Tanggal</label>
                            <input type="date" {...register('end_date')} className="w-full border p-2 rounded" />
                            {errors.end_date && <span className="text-red-500 text-xs">{errors.end_date.message}</span>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Alasan</label>
                        <textarea {...register('reason')} className="w-full border p-2 rounded" rows="3"></textarea>
                        {errors.reason && <span className="text-red-500 text-xs">{errors.reason.message}</span>}
                    </div>

                    <div className="flex justify-end gap-2 mt-6">
                        <button 
                            type="button" 
                            onClick={() => setIsModalOpen(false)}
                            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                        >
                            Batal
                        </button>
                        <button 
                            type="submit" 
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                            Kirim Pengajuan
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default LeaveRequest;
