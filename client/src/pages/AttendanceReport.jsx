import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

const AttendanceReport = () => {
  const [logs, setLogs] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    startDate: new Date().toISOString().split('T')[0].slice(0, 7) + '-01', // First day of current month
    endDate: new Date().toISOString().split('T')[0], // Today
    employeeId: ''
  });

  useEffect(() => {
    fetchEmployees();
    handleFilter(); // Initial load
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await api.get('/employees');
      setEmployees(response.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const handleFilter = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.employeeId) params.append('employeeId', filters.employeeId);

      const response = await api.get(`/attendance/report?${params.toString()}`);
      setLogs(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching report:', error);
      alert('Gagal memuat laporan');
    } finally {
      setLoading(false);
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    
    doc.text('Laporan Absensi Karyawan', 14, 15);
    doc.text(`Periode: ${filters.startDate} s/d ${filters.endDate}`, 14, 22);

    const tableColumn = ["No", "Tanggal", "NIP", "Nama", "Masuk", "Pulang", "Status", "Keterangan"];
    const tableRows = [];

    logs.forEach((log, index) => {
      const rowData = [
        index + 1,
        log.date,
        log.Employee?.nip || '-',
        log.Employee?.full_name || '-',
        log.check_in_time ? new Date(log.check_in_time).toLocaleTimeString() : '-',
        log.check_out_time ? new Date(log.check_out_time).toLocaleTimeString() : '-',
        log.status,
        log.notes || '-'
      ];
      tableRows.push(rowData);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 30,
    });

    doc.save(`Laporan_Absensi_${filters.startDate}_${filters.endDate}.pdf`);
  };

  const exportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(logs.map((log, index) => ({
      No: index + 1,
      Tanggal: log.date,
      NIP: log.Employee?.nip,
      Nama: log.Employee?.full_name,
      Departemen: log.Employee?.department,
      'Jam Masuk': log.check_in_time ? new Date(log.check_in_time).toLocaleTimeString() : '-',
      'Jam Pulang': log.check_out_time ? new Date(log.check_out_time).toLocaleTimeString() : '-',
      Status: log.status,
      Keterangan: log.notes || '-'
    })));

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Absensi");
    XLSX.writeFile(workbook, `Laporan_Absensi_${filters.startDate}_${filters.endDate}.xlsx`);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Laporan Absensi</h1>

      {/* Filter Section */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dari Tanggal</label>
            <input
              type="date"
              className="w-full border p-2 rounded"
              value={filters.startDate}
              onChange={(e) => setFilters({...filters, startDate: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sampai Tanggal</label>
            <input
              type="date"
              className="w-full border p-2 rounded"
              value={filters.endDate}
              onChange={(e) => setFilters({...filters, endDate: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Karyawan</label>
            <select
              className="w-full border p-2 rounded"
              value={filters.employeeId}
              onChange={(e) => setFilters({...filters, employeeId: e.target.value})}
            >
              <option value="">Semua Karyawan</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.full_name}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleFilter}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Tampilkan
            </button>
            <button
              onClick={() => {
                setFilters({
                    startDate: new Date().toISOString().split('T')[0].slice(0, 7) + '-01',
                    endDate: new Date().toISOString().split('T')[0],
                    employeeId: ''
                });
                // handleFilter will be called by user clicking "Tampilkan" or we can auto-call it here
              }}
              className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2 mb-4">
        <button
          onClick={exportPDF}
          disabled={logs.length === 0}
          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:opacity-50"
        >
          Export PDF
        </button>
        <button
          onClick={exportExcel}
          disabled={logs.length === 0}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
        >
          Export Excel
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">No</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">NIP</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Jam Masuk</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Jam Pulang</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Keterangan</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan="8" className="px-6 py-4 text-center">Loading...</td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan="8" className="px-6 py-4 text-center">Tidak ada data absensi</td>
              </tr>
            ) : (
              logs.map((log, index) => (
                <tr key={log.id}>
                  <td className="px-6 py-4 whitespace-nowrap">{index + 1}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{log.date}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{log.Employee?.nip}</td>
                  <td className="px-6 py-4 whitespace-nowrap font-medium">{log.Employee?.full_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-green-600">
                    {log.check_in_time ? new Date(log.check_in_time).toLocaleTimeString() : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-red-600">
                    {log.check_out_time ? new Date(log.check_out_time).toLocaleTimeString() : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${log.status === 'hadir' ? 'bg-green-100 text-green-800' : 
                        log.status === 'terlambat' ? 'bg-yellow-100 text-yellow-800' : 
                        'bg-red-100 text-red-800'}`}>
                      {log.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{log.notes || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AttendanceReport;