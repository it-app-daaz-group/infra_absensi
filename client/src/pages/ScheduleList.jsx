import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Plus, Edit, Trash2, Clock } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const scheduleSchema = z.object({
  shift_name: z.string().min(1, 'Nama Shift wajib diisi'),
  start_time: z.string().min(1, 'Jam Masuk wajib diisi'),
  end_time: z.string().min(1, 'Jam Pulang wajib diisi'),
  late_tolerance_minutes: z.string().transform(val => parseInt(val)).or(z.number()),
  is_default: z.boolean().optional(),
});

const ScheduleList = () => {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(scheduleSchema),
  });

  const fetchSchedules = async () => {
    try {
      const response = await api.get('/schedules');
      setSchedules(response.data);
    } catch (error) {
      console.error('Error fetching schedules:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  const handleAdd = () => {
    setEditingSchedule(null);
    reset({
        shift_name: '',
        start_time: '',
        end_time: '',
        late_tolerance_minutes: 15,
        is_default: false
    });
    setIsModalOpen(true);
  };

  const handleEdit = (schedule) => {
    setEditingSchedule(schedule);
    reset({
        shift_name: schedule.shift_name,
        start_time: schedule.start_time,
        end_time: schedule.end_time,
        late_tolerance_minutes: schedule.late_tolerance_minutes,
        is_default: schedule.is_default
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus jadwal ini?')) {
      try {
        await api.delete(`/schedules/${id}`);
        fetchSchedules();
      } catch (error) {
        alert('Gagal menghapus jadwal');
      }
    }
  };

  const onSubmit = async (data) => {
    try {
      if (editingSchedule) {
        await api.put(`/schedules/${editingSchedule.id}`, data);
      } else {
        await api.post('/schedules', data);
      }
      setIsModalOpen(false);
      fetchSchedules();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal menyimpan jadwal');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Manajemen Jadwal Kerja</h1>
        <button 
          onClick={handleAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
        >
          <Plus size={18} className="mr-2" />
          Tambah Jadwal
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
            <p>Loading...</p>
        ) : schedules.map((schedule) => (
          <div key={schedule.id} className="bg-white rounded-xl shadow-md p-6 border border-gray-100 relative">
             {schedule.is_default && (
                <span className="absolute top-4 right-4 bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-bold">
                    Default
                </span>
             )}
            <div className="flex items-center mb-4">
                <div className="bg-blue-100 p-3 rounded-full mr-4">
                    <Clock className="text-blue-600" size={24} />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-gray-800">{schedule.shift_name}</h3>
                    <p className="text-sm text-gray-500">Toleransi: {schedule.late_tolerance_minutes} menit</p>
                </div>
            </div>
            
            <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg mb-4">
                <div className="text-center w-1/2 border-r border-gray-200">
                    <p className="text-xs text-gray-500 uppercase">Masuk</p>
                    <p className="font-bold text-gray-800">{schedule.start_time}</p>
                </div>
                <div className="text-center w-1/2">
                    <p className="text-xs text-gray-500 uppercase">Pulang</p>
                    <p className="font-bold text-gray-800">{schedule.end_time}</p>
                </div>
            </div>

            <div className="flex justify-end space-x-2 mt-2">
                <button 
                    onClick={() => handleEdit(schedule)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                >
                    <Edit size={18} />
                </button>
                <button 
                    onClick={() => handleDelete(schedule.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                    <Trash2 size={18} />
                </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <h2 className="text-xl font-bold mb-4">{editingSchedule ? 'Edit Jadwal' : 'Tambah Jadwal'}</h2>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Nama Shift</label>
                        <input {...register('shift_name')} className="w-full border p-2 rounded" placeholder="Contoh: Shift Pagi" />
                        {errors.shift_name && <span className="text-red-500 text-xs">{errors.shift_name.message}</span>}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Jam Masuk</label>
                            <input type="time" {...register('start_time')} className="w-full border p-2 rounded" />
                            {errors.start_time && <span className="text-red-500 text-xs">{errors.start_time.message}</span>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Jam Pulang</label>
                            <input type="time" {...register('end_time')} className="w-full border p-2 rounded" />
                            {errors.end_time && <span className="text-red-500 text-xs">{errors.end_time.message}</span>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Toleransi Keterlambatan (menit)</label>
                        <input type="number" {...register('late_tolerance_minutes')} className="w-full border p-2 rounded" />
                    </div>

                    <div className="flex items-center">
                        <input type="checkbox" {...register('is_default')} id="is_default" className="mr-2" />
                        <label htmlFor="is_default" className="text-sm">Set sebagai Default Shift</label>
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
                            Simpan
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default ScheduleList;
