import React, { useState } from 'react';
import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutDashboard, Users, Settings, ClipboardList, FileText, Menu, X, Clock, Calendar, Building, ChevronDown, ChevronRight, UserCog, Shield } from 'lucide-react';

const MainLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(true);
  const [isStaffOpen, setIsStaffOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-blue-50';
  const isSettingsActive = ['/leaves', '/employees', '/schedules', '/departments'].includes(location.pathname);
  const isStaffActive = ['/users', '/roles', '/audit-logs'].includes(location.pathname);

  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white shadow-sm z-30 flex items-center justify-between px-4">
        <h1 className="text-xl font-bold text-blue-600">Absensi App</h1>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-md">
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Backdrop */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={closeSidebar}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-64 bg-white shadow-md flex flex-col
        transform transition-transform duration-200 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 border-b hidden lg:block">
          <h1 className="text-2xl font-bold text-blue-600">Absensi App</h1>
          <p className="text-sm text-gray-500">Welcome, {user?.username}</p>
        </div>

        {/* Mobile User Info in Sidebar */}
        <div className="p-6 border-b lg:hidden bg-blue-50">
           <p className="font-semibold text-gray-800">{user?.username}</p>
           <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <Link 
            to="/" 
            onClick={closeSidebar}
            className={`flex items-center p-3 rounded-md transition-colors ${isActive('/')}`}
          >
            <LayoutDashboard size={20} className="mr-3" />
            Dashboard
          </Link>

          <Link 
            to="/attendance" 
            onClick={closeSidebar}
            className={`flex items-center p-3 rounded-md transition-colors ${isActive('/attendance')}`}
          >
            <ClipboardList size={20} className="mr-3" />
            Absensi Saya
          </Link>
          
          {(user?.role === 'admin' || user?.role === 'hr') && (
            <Link 
              to="/reports" 
              onClick={closeSidebar}
              className={`flex items-center p-3 rounded-md transition-colors ${isActive('/reports')}`}
            >
              <FileText size={20} className="mr-3" />
              Laporan Absensi
            </Link>
          )}

          {/* Pengaturan Submenu */}
          <div>
            <button
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              className={`w-full flex items-center justify-between p-3 rounded-md transition-colors text-gray-700 hover:bg-blue-50 ${isSettingsActive ? 'bg-blue-50 text-blue-700' : ''}`}
            >
              <div className="flex items-center">
                <Settings size={20} className="mr-3" />
                Pengaturan
              </div>
              {isSettingsOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>

            {isSettingsOpen && (
              <div className="mt-1 space-y-1">
                <Link 
                  to="/leaves" 
                  onClick={closeSidebar}
                  className={`flex items-center p-3 pl-11 rounded-md transition-colors ${isActive('/leaves')}`}
                >
                  <Calendar size={18} className="mr-3" />
                  Cuti & Izin
                </Link>

                {(user?.role === 'admin' || user?.role === 'hr') && (
                  <>
                    <Link 
                      to="/employees" 
                      onClick={closeSidebar}
                      className={`flex items-center p-3 pl-11 rounded-md transition-colors ${isActive('/employees')}`}
                    >
                      <Users size={18} className="mr-3" />
                      Karyawan
                    </Link>
                    <Link 
                      to="/schedules" 
                      onClick={closeSidebar}
                      className={`flex items-center p-3 pl-11 rounded-md transition-colors ${isActive('/schedules')}`}
                    >
                      <Clock size={18} className="mr-3" />
                      Jadwal Kerja
                    </Link>
                    <Link 
                      to="/departments" 
                      onClick={closeSidebar}
                      className={`flex items-center p-3 pl-11 rounded-md transition-colors ${isActive('/departments')}`}
                    >
                      <Building size={18} className="mr-3" />
                      Departemen
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Manajemen Staff Submenu (Admin Only) */}
          {user?.role === 'admin' && (
             <div>
                <button
                  onClick={() => setIsStaffOpen(!isStaffOpen)}
                  className={`w-full flex items-center justify-between p-3 rounded-md transition-colors text-gray-700 hover:bg-blue-50 ${isStaffActive ? 'bg-blue-50 text-blue-700' : ''}`}
                >
                  <div className="flex items-center">
                    <UserCog size={20} className="mr-3" />
                    Manajemen Staff
                  </div>
                  {isStaffOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </button>

                {isStaffOpen && (
                  <div className="mt-1 space-y-1">
                    <Link 
                      to="/users" 
                      onClick={closeSidebar}
                      className={`flex items-center p-3 pl-11 rounded-md transition-colors ${isActive('/users')}`}
                    >
                      <Users size={18} className="mr-3" />
                      User
                    </Link>
                    <Link 
                      to="/roles" 
                      onClick={closeSidebar}
                      className={`flex items-center p-3 pl-11 rounded-md transition-colors ${isActive('/roles')}`}
                    >
                      <Shield size={18} className="mr-3" />
                      Roles & Permissions
                    </Link>
                    <Link 
                      to="/audit-logs" 
                      onClick={closeSidebar}
                      className={`flex items-center p-3 pl-11 rounded-md transition-colors ${isActive('/audit-logs')}`}
                    >
                      <ClipboardList size={18} className="mr-3" />
                      Audit Logs
                    </Link>
                  </div>
                )}
             </div>
          )}
        </nav>

        <div className="p-4 border-t">
          <button 
            onClick={handleLogout}
            className="flex items-center w-full p-3 text-red-600 hover:bg-red-50 rounded-md transition-colors"
          >
            <LogOut size={20} className="mr-3" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-4 lg:p-8 pt-20 lg:pt-8 w-full">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;