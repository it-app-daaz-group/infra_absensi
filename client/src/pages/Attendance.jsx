import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Clock, CheckCircle, XCircle } from 'lucide-react';

const Attendance = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [todayStatus, setTodayStatus] = useState(null); // 'none', 'checked_in', 'checked_out'
  const [currentTime, setCurrentTime] = useState(new Date());

  // Clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await api.get(`/attendance/history?employeeId=${user.employeeId}`);
      setLogs(response.data);
      
      // Check today's status
      const today = new Date().toISOString().split('T')[0];
      const todayLog = response.data.find(log => log.date === today);
      
      if (todayLog) {
        if (todayLog.check_out_time) {
          setTodayStatus('checked_out');
        } else {
          setTodayStatus('checked_in');
        }
      } else {
        setTodayStatus('none');
      }
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.employeeId) {
      fetchHistory();
    } else {
        setLoading(false);
    }
  }, [user]);

  const handleCheckIn = async () => {
    try {
      await api.post('/attendance/checkin', { employee_id: user.employeeId });
      alert('Berhasil Check-In!');
      fetchHistory();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal Check-In');
    }
  };

  const handleCheckOut = async () => {
    try {
      await api.post('/attendance/checkout', { employee_id: user.employeeId });
      alert('Berhasil Check-Out!');
      fetchHistory();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal Check-Out');
    }
  };

  if (!user?.employeeId) {
    return (
      <div className="p-4 bg-yellow-100 text-yellow-800 rounded-lg">
        Anda belum terdaftar sebagai karyawan. Hubungi Admin/HR untuk menautkan akun Anda.
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Absensi Saya</h1>

      {/* Card Absen */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8 text-center">
        <div className="mb-4">
          <p className="text-gray-500 text-sm">Waktu Saat Ini</p>
          <div className="text-4xl font-bold text-gray-800 font-mono">
            {currentTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          <p className="text-gray-600 mt-1">
            {currentTime.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        <div className="flex justify-center space-x-4">
          <button
            onClick={handleCheckIn}
            disabled={todayStatus !== 'none'}
            className={`flex items-center px-6 py-3 rounded-lg text-white font-bold transition-all ${
              todayStatus === 'none' 
                ? 'bg-green-600 hover:bg-green-700 shadow-lg transform hover:-translate-y-1' 
                : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            <Clock className="mr-2" />
            Check In
          </button>

          <button
            onClick={handleCheckOut}
            disabled={todayStatus !== 'checked_in'}
            className={`flex items-center px-6 py-3 rounded-lg text-white font-bold transition-all ${
              todayStatus === 'checked_in' 
                ? 'bg-red-600 hover:bg-red-700 shadow-lg transform hover:-translate-y-1' 
                : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            <Clock className="mr-2" />
            Check Out
          </button>
        </div>
        
        <div className="mt-4 text-sm font-medium">
            Status Hari Ini: 
            <span className={`ml-2 ${
                todayStatus === 'none' ? 'text-gray-500' :
                todayStatus === 'checked_in' ? 'text-green-600' : 'text-blue-600'
            }`}>
                {todayStatus === 'none' ? 'Belum Absen' : 
                 todayStatus === 'checked_in' ? 'Sudah Check-In' : 'Selesai (Pulang)'}
            </span>
        </div>
      </div>

      {/* Riwayat Absensi */}
      <h2 className="text-lg font-bold mb-4 text-gray-700">Riwayat Kehadiran</h2>
      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Masuk</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pulang</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan="4" className="text-center py-4">Loading...</td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan="4" className="text-center py-4">Belum ada data absensi</td></tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(log.date).toLocaleDateString('id-ID')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {log.check_in_time ? new Date(log.check_in_time).toLocaleTimeString('id-ID') : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {log.check_out_time ? new Date(log.check_out_time).toLocaleTimeString('id-ID') : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                     <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${log.status === 'hadir' ? 'bg-green-100 text-green-800' : 
                          log.status === 'terlambat' ? 'bg-yellow-100 text-yellow-800' : 
                          'bg-red-100 text-red-800'}`}>
                      {log.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Attendance;
