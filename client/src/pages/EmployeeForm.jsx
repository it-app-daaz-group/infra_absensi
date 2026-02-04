import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../services/api';

const employeeSchema = z.object({
  nip: z.string().min(1, 'NIP Wajib diisi'),
  full_name: z.string().min(1, 'Nama Lengkap Wajib diisi'),
  position: z.string().optional(),
  department: z.string().optional(),
  phone: z.string().optional(),
  join_date: z.string().optional(),
  schedule_id: z.string().optional(), // We'll handle number conversion
  
  // Optional Account Creation
  create_user_account: z.boolean().optional(),
  username: z.string().optional(),
  password: z.string().optional(),
}).refine((data) => {
  if (data.create_user_account) {
    return !!data.username && !!data.password;
  }
  return true;
}, {
  message: "Username dan Password wajib diisi jika buat akun user",
  path: ["username"], // Error will point to username field
});

const EmployeeForm = ({ employee, onClose, onSuccess }) => {
  const isEdit = !!employee;
  const [schedules, setSchedules] = useState([]);
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [scheduleRes, deptRes] = await Promise.all([
          api.get('/schedules'),
          api.get('/departments')
        ]);
        setSchedules(scheduleRes.data);
        setDepartments(deptRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, []);

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      nip: employee?.nip || '',
      full_name: employee?.full_name || '',
      position: employee?.position || '',
      department: employee?.department_id ? String(employee.department_id) : (employee?.department || ''), // Fallback to string if no ID
      department_id: employee?.department_id ? String(employee.department_id) : '',
      phone: employee?.phone || '',
      join_date: employee?.join_date ? employee.join_date.split('T')[0] : '', // Format YYYY-MM-DD
      schedule_id: employee?.schedule_id ? String(employee.schedule_id) : '1', // Default to Regular (1)
      create_user_account: false,
    }
  });

  const createUserAccount = watch('create_user_account');

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        schedule_id: parseInt(data.schedule_id),
        department_id: data.department_id ? parseInt(data.department_id) : null,
      };

      if (isEdit) {
        await api.put(`/employees/${employee.id}`, payload);
      } else {
        await api.post('/employees', payload);
      }
      onSuccess();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal menyimpan data');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">{isEdit ? 'Edit Karyawan' : 'Tambah Karyawan Baru'}</h2>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium">NIP</label>
              <input {...register('nip')} className="w-full border p-2 rounded" disabled={isEdit} />
              {errors.nip && <span className="text-red-500 text-sm">{errors.nip.message}</span>}
            </div>
            
            <div>
              <label className="block text-sm font-medium">Nama Lengkap</label>
              <input {...register('full_name')} className="w-full border p-2 rounded" />
              {errors.full_name && <span className="text-red-500 text-sm">{errors.full_name.message}</span>}
            </div>

            <div>
              <label className="block text-sm font-medium">Jabatan</label>
              <input {...register('position')} className="w-full border p-2 rounded" />
            </div>

            <div>
              <label className="block text-sm font-medium">Departemen</label>
              <select {...register('department_id')} className="w-full border p-2 rounded">
                <option value="">Pilih Departemen</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>
                    {dept.department_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium">No. HP</label>
              <input {...register('phone')} className="w-full border p-2 rounded" />
            </div>

            <div>
              <label className="block text-sm font-medium">Tanggal Bergabung</label>
              <input type="date" {...register('join_date')} className="w-full border p-2 rounded" />
            </div>
            
             <div>
              <label className="block text-sm font-medium">Jadwal Kerja</label>
              <select {...register('schedule_id')} className="w-full border p-2 rounded">
                <option value="">Pilih Jadwal</option>
                {schedules.map(sch => (
                    <option key={sch.id} value={sch.id}>
                        {sch.shift_name} ({sch.start_time.slice(0, 5)} - {sch.end_time.slice(0, 5)})
                    </option>
                ))}
              </select>
            </div>
          </div>

          {!isEdit && (
            <div className="border-t pt-4 mt-4">
              <label className="flex items-center space-x-2">
                <input type="checkbox" {...register('create_user_account')} />
                <span className="font-medium">Buat Akun Login User?</span>
              </label>

              {createUserAccount && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 bg-gray-50 p-3 rounded">
                   <div>
                    <label className="block text-sm font-medium">Username</label>
                    <input {...register('username')} className="w-full border p-2 rounded" />
                    {errors.username && <span className="text-red-500 text-sm">{errors.username.message}</span>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium">Password</label>
                    <input type="password" {...register('password')} className="w-full border p-2 rounded" />
                    {errors.password && <span className="text-red-500 text-sm">{errors.password.message}</span>}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end space-x-2 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Batal</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeForm;
