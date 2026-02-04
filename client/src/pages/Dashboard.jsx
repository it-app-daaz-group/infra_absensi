import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Users, CheckCircle, Clock, XCircle, Activity, Calendar } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    summary: {
      totalEmployees: 0,
      present: 0,
      late: 0,
      onTime: 0,
      absent: 0
    },
    recentActivities: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/attendance/dashboard-stats');
        setStats(response.data);
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const StatCard = ({ title, value, icon: Icon, color, subText }) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
          {subText && <p className={`text-xs mt-2 ${color.text}`}>{subText}</p>}
        </div>
        <div className={`p-3 rounded-full ${color.bg}`}>
          <Icon className={`w-6 h-6 ${color.text}`} />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-sm lg:text-base text-gray-500 mt-1">Selamat datang kembali, <span className="font-semibold text-blue-600">{user?.username}</span>!</p>
        </div>
        <div className="bg-white px-3 py-1.5 lg:px-4 lg:py-2 rounded-lg shadow-sm border flex items-center gap-2 text-sm lg:text-base w-full md:w-auto">
          <Calendar className="w-4 h-4 text-gray-500" />
          <span className="font-medium text-gray-600">
            {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Karyawan" 
          value={stats.summary.totalEmployees} 
          icon={Users} 
          color={{ bg: 'bg-blue-50', text: 'text-blue-600' }}
          subText="Karyawan aktif"
        />
        <StatCard 
          title="Hadir Hari Ini" 
          value={stats.summary.present} 
          icon={CheckCircle} 
          color={{ bg: 'bg-green-50', text: 'text-green-600' }}
          subText={`${stats.summary.onTime} Tepat Waktu`}
        />
        <StatCard 
          title="Terlambat" 
          value={stats.summary.late} 
          icon={Clock} 
          color={{ bg: 'bg-yellow-50', text: 'text-yellow-600' }}
          subText="Perlu perhatian"
        />
        <StatCard 
          title="Belum Hadir/Absen" 
          value={stats.summary.absent} 
          icon={XCircle} 
          color={{ bg: 'bg-red-50', text: 'text-red-600' }}
          subText="Belum check-in"
        />
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600" />
              Aktivitas Terbaru
            </h3>
          </div>
          <div className="divide-y divide-gray-100">
            {stats.recentActivities.length > 0 ? (
              stats.recentActivities.map((log) => (
                <div key={log.id} className="p-4 hover:bg-gray-50 transition-colors flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-2 h-2 rounded-full ${log.status === 'hadir' ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                    <div>
                      <p className="font-medium text-gray-800">{log.Employee?.full_name}</p>
                      <p className="text-xs text-gray-500">{log.Employee?.position}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-700">
                      {log.check_out_time 
                        ? `Pulang: ${new Date(log.check_out_time).toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})}`
                        : `Masuk: ${new Date(log.check_in_time).toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})}`
                      }
                    </p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      log.status === 'hadir' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {log.status === 'hadir' ? 'Tepat Waktu' : 'Terlambat'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500">
                Belum ada aktivitas hari ini
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions / Info */}
        <div className="space-y-6">
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl shadow-md p-6 text-white">
                <h3 className="font-bold text-lg mb-2">Halo, {user?.username}!</h3>
                <p className="text-blue-100 text-sm mb-4">Jangan lupa untuk melakukan absensi masuk dan pulang sesuai jadwal kerja Anda.</p>
                <a href="/attendance" className="inline-block bg-white text-blue-600 px-4 py-2 rounded-lg font-medium text-sm hover:bg-blue-50 transition-colors shadow-sm">
                    Buka Halaman Absensi
                </a>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="font-semibold text-gray-800 mb-4">Informasi Shift</h3>
                <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Jam Masuk</span>
                        <span className="font-medium">08:00 WIB</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Jam Pulang</span>
                        <span className="font-medium">17:00 WIB</span>
                    </div>
                    <div className="pt-3 border-t border-gray-100">
                        <p className="text-xs text-gray-400 text-center">Pastikan check-in sebelum 08:15 untuk menghindari status terlambat.</p>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;