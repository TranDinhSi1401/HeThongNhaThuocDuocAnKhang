import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  Legend, ResponsiveContainer, PieChart, Pie, Cell 
} from 'recharts';
import { 
  Search, Calendar, Filter, FileText, DollarSign, 
  Users, CreditCard, ShoppingBag, X, User, Clock, Check
} from 'lucide-react';
import axios from '../api/axios';

const COLORS = ['#ef4444', '#10b981', '#3b82f6', '#f59e0b'];

const History = () => {
  // Database States
  const [invoices, setInvoices] = useState([]);
  const [products, setProducts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [customers, setCustomers] = useState([]);

  // Filter States
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [searchPhone, setSearchPhone] = useState('');

  // Selected Invoice Modal State
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const fetchData = async () => {
    try {
      const [invRes, prodRes, empRes, custRes] = await Promise.all([
        axios.get('/api/invoices'),
        axios.get('/api/products'),
        axios.get('/api/employees'),
        axios.get('/api/customers')
      ]);
      // Kiểm tra dữ liệu trả về có phải mảng không (Vite dev server có thể trả HTML)
      setInvoices(Array.isArray(invRes.data) ? invRes.data : []);
      setProducts(Array.isArray(prodRes.data) ? prodRes.data : []);
      setEmployees(Array.isArray(empRes.data) ? empRes.data : []);
      setCustomers(Array.isArray(custRes.data) ? custRes.data : []);
    } catch (err) {
      console.warn('API chưa sẵn sàng, dữ liệu lịch sử sẽ trống:', err.message);
    }
  };

  // Load Data
  useEffect(() => {
    fetchData();
  }, []);

  // Helper resolvers
  const getEmployeeName = (id) => {
    const emp = employees.find(e => e._id === id);
    return emp ? `${emp.lastName} ${emp.firstName}` : id;
  };

  const getCustomerName = (id) => {
    const cust = customers.find(c => c._id === id);
    return cust ? `${cust.lastName} ${cust.firstName}` : 'Khách Vãng Lai';
  };

  const getCustomerPhone = (id) => {
    const cust = customers.find(c => c._id === id);
    return cust ? cust.phone : 'N/A';
  };

  // Apply filters
  const filteredInvoices = invoices.filter(inv => {
    // 1. Date filter
    const createdDate = new Date(inv.createdDate);
    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0,0,0,0);
      if (createdDate < start) return false;
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23,59,59,999);
      if (createdDate > end) return false;
    }
    
    // 2. Employee filter
    if (selectedEmployeeId && inv.employeeId !== selectedEmployeeId) {
      return false;
    }

    // 3. Customer phone filter
    if (searchPhone.trim()) {
      const phone = getCustomerPhone(inv.customerId);
      if (!phone.includes(searchPhone.trim())) return false;
    }

    return true;
  });

  // Calculate KPI values
  const totalInvoicesCount = filteredInvoices.length;
  const totalRevenue = filteredInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const averageOrderValue = totalInvoicesCount > 0 ? totalRevenue / totalInvoicesCount : 0;
  const totalCustomersRegistered = customers.length; // Active user database count

  // Calculate Bar Chart Data (Revenue by Day)
  const getDailyRevenueData = () => {
    const dailyMap = {};
    
    // Initialize standard range if empty, otherwise group
    filteredInvoices.forEach(inv => {
      // Date format YYYY-MM-DD
      const dateStr = inv.createdDate.split('T')[0];
      
      // Formatting date label: e.g. "01/06"
      const dateParts = dateStr.split('-');
      const label = dateParts.length === 3 ? `${dateParts[2]}/${dateParts[1]}` : dateStr;

      if (!dailyMap[label]) {
        dailyMap[label] = 0;
      }
      dailyMap[label] += inv.totalAmount;
    });

    const data = Object.keys(dailyMap).map(key => ({
      name: key,
      'Doanh thu': dailyMap[key]
    }));

    // Sort by date key
    return data.sort((a,b) => {
      const partA = a.name.split('/');
      const partB = b.name.split('/');
      return new Date(2026, partA[1]-1, partA[0]) - new Date(2026, partB[1]-1, partB[0]);
    });
  };

  // Calculate Pie Chart Data (Category breakdown)
  const getCategoryBreakdownData = () => {
    const categoryTotals = {
      THUOC_KE_DON: 0,
      THUOC_KHONG_KE_DON: 0,
      THUC_PHAM_CHUC_NANG: 0
    };

    filteredInvoices.forEach(inv => {
      inv.details.forEach(item => {
        const prod = products.find(p => p._id === item.productId);
        const cat = prod ? prod.type : 'OTHER';
        const lineTotal = item.price * item.quantity;
        
        if (categoryTotals[cat] !== undefined) {
          categoryTotals[cat] += lineTotal;
        } else {
          // fallback
          categoryTotals.THUOC_KHONG_KE_DON += lineTotal;
        }
      });
    });

    return [
      { name: 'Thuốc kê đơn', value: categoryTotals.THUOC_KE_DON },
      { name: 'Thuốc không kê đơn', value: categoryTotals.THUOC_KHONG_KE_DON },
      { name: 'Thực phẩm chức năng', value: categoryTotals.THUC_PHAM_CHUC_NANG }
    ].filter(item => item.value > 0); // only show category with revenue
  };

  const dailyRevenueData = getDailyRevenueData();
  const categoryData = getCategoryBreakdownData();

  // Reset all filters
  const handleClearFilters = () => {
    setStartDate('');
    setEndDate('');
    setSelectedEmployeeId('');
    setSearchPhone('');
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 relative bg-slate-950">
      
      {/* Liquid Glass Background Blobs */}
      <div className="absolute top-[5%] left-[-10%] w-[500px] h-[500px] bg-gradient-to-tr from-emerald-500/8 to-teal-500/4 blur-3xl pointer-events-none animate-liquid-1 z-0"></div>
      <div className="absolute bottom-[5%] right-[-10%] w-[600px] h-[600px] bg-gradient-to-br from-teal-500/8 to-emerald-500/4 blur-3xl pointer-events-none animate-liquid-2 z-0"></div>
      
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-bold tracking-wide text-slate-100">Lịch sử Hóa đơn & Thống kê doanh thu</h2>
        <p className="text-xs text-slate-400 mt-1">
          Theo dõi doanh số bán hàng, lọc đơn hàng và trực quan hóa cơ cấu sản phẩm.
        </p>
      </div>

      {/* KPI METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        
        {/* KPI: Total Invoices */}
        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900 bg-opacity-40 flex items-center gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Tổng Số Hóa Đơn</span>
            <span className="text-2xl font-bold font-mono text-slate-100 block mt-0.5">{totalInvoicesCount}</span>
          </div>
        </div>

        {/* KPI: Total Revenue */}
        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900 bg-opacity-40 flex items-center gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Tổng Doanh Thu</span>
            <span className="text-2xl font-bold font-mono text-emerald-400 block mt-0.5">{totalRevenue.toLocaleString()}đ</span>
          </div>
        </div>

        {/* KPI: Average Order Value */}
        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900 bg-opacity-40 flex items-center gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Doanh Thu TB / Đơn</span>
            <span className="text-2xl font-bold font-mono text-slate-100 block mt-0.5">{Math.round(averageOrderValue).toLocaleString()}đ</span>
          </div>
        </div>

        {/* KPI: Total Customers */}
        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900 bg-opacity-40 flex items-center gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Khách Hàng Tích Lũy</span>
            <span className="text-2xl font-bold font-mono text-slate-100 block mt-0.5">{totalCustomersRegistered}</span>
          </div>
        </div>

      </div>

      {/* FILTER PANEL */}
      <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900 bg-opacity-30 backdrop-blur-md space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-300">
          <Filter className="w-4 h-4 text-emerald-400" />
          Bộ lọc hóa đơn
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {/* Start Date */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1.5 pl-1">
              Từ ngày
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                <Calendar className="w-3.5 h-3.5" />
              </span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl glass-input text-xs font-semibold"
              />
            </div>
          </div>

          {/* End Date */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1.5 pl-1">
              Đến ngày
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                <Calendar className="w-3.5 h-3.5" />
              </span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl glass-input text-xs font-semibold"
              />
            </div>
          </div>

          {/* Cashier selection dropdown */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1.5 pl-1">
              Nhân viên bán
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                <User className="w-3.5 h-3.5" />
              </span>
              <select
                value={selectedEmployeeId}
                onChange={(e) => setSelectedEmployeeId(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl glass-input text-xs font-semibold focus:outline-none"
              >
                <option value="">Tất cả nhân viên</option>
                {employees.map(emp => (
                  <option key={emp._id} value={emp._id}>
                    {emp.lastName} {emp.firstName} ({emp._id})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Customer lookup phone search */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1.5 pl-1">
              SĐT khách hàng
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                <Search className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                placeholder="Tìm SĐT..."
                value={searchPhone}
                onChange={(e) => setSearchPhone(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl glass-input text-xs font-semibold"
              />
            </div>
          </div>
        </div>

        {/* Clear filter triggers */}
        <div className="flex justify-end pt-1">
          <button
            onClick={handleClearFilters}
            className="text-[11px] font-semibold text-slate-400 hover:text-slate-200 py-1.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-750 transition-colors border border-slate-700 cursor-pointer"
          >
            Xóa bộ lọc
          </button>
        </div>
      </div>

      {/* CHARTS CONTAINER SECTION */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Daily Revenue Bar Chart (col-span-2) */}
        <div className="md:col-span-2 p-5 rounded-2xl border border-slate-800 bg-slate-900 bg-opacity-40 flex flex-col h-80">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 pl-1">Xu hướng Doanh thu hàng ngày</h3>
          <div className="flex-1 w-full text-xs font-medium">
            {dailyRevenueData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500 italic">Không có dữ liệu hiển thị biểu đồ</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyRevenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" tickLine={false} />
                  <YAxis stroke="#64748b" tickLine={false} tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', borderRadius: '8px' }} 
                    formatter={(v) => [`${v.toLocaleString()}đ`, 'Doanh thu']}
                  />
                  <Bar dataKey="Doanh thu" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Product Category Revenue Pie Chart (col-span-1) */}
        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900 bg-opacity-40 flex flex-col h-80">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 pl-1">Cơ cấu Doanh thu nhóm thuốc</h3>
          <div className="flex-1 w-full text-xs font-medium relative">
            {categoryData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500 italic">Không có dữ liệu phân loại sản phẩm</div>
            ) : (
              <div className="h-full flex flex-col justify-between">
                <div className="flex-1 min-h-[160px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', borderRadius: '8px' }} 
                        formatter={(v) => [`${v.toLocaleString()}đ`, entry => entry]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                {/* Labels legend representation list */}
                <div className="space-y-1 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/40 text-[10px]">
                  {categoryData.map((entry, index) => (
                    <div key={entry.name} className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                        <span className="text-slate-400 font-medium">{entry.name}</span>
                      </div>
                      <span className="font-mono text-slate-200 font-bold">{entry.value.toLocaleString()}đ</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* INVOICES TABLE VIEW GRID */}
      <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900 bg-opacity-40 overflow-hidden flex flex-col">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 pl-1">Danh sách hóa đơn giao dịch</h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-300">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-bold bg-slate-950/30">
                <th className="p-4 rounded-l-lg">Mã Hóa Đơn</th>
                <th className="p-4">Thời gian</th>
                <th className="p-4">Nhân viên bán</th>
                <th className="p-4">Khách hàng</th>
                <th className="p-4 text-right">Tổng tiền</th>
                <th className="p-4">Thanh toán</th>
                <th className="p-4 rounded-r-lg text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-slate-500 font-medium">
                    Không tìm thấy hóa đơn nào khớp với bộ lọc
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr 
                    key={inv._id}
                    className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors"
                  >
                    <td className="p-4 font-mono font-bold text-slate-200">{inv._id}</td>
                    <td className="p-4 font-mono text-[11px] text-slate-400">
                      {new Date(inv.createdDate).toLocaleString()}
                    </td>
                    <td className="p-4 font-medium text-slate-300">{getEmployeeName(inv.employeeId)}</td>
                    <td className="p-4">
                      <div className="font-medium text-slate-300">{getCustomerName(inv.customerId)}</div>
                      <div className="text-[10px] font-mono text-slate-500 mt-0.5">{getCustomerPhone(inv.customerId)}</div>
                    </td>
                    <td className="p-4 text-right font-mono font-bold text-emerald-400">
                      {inv.totalAmount.toLocaleString()}đ
                    </td>
                    <td className="p-4">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                        inv.isBankTransfer
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/25'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/25'
                      }`}>
                        {inv.isBankTransfer ? 'Chuyển khoản' : 'Tiền mặt'}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => {
                          setSelectedInvoice(inv);
                          setShowDetailModal(true);
                        }}
                        className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-200 border border-slate-700 transition-colors cursor-pointer"
                      >
                        Chi tiết
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DETAIL MODAL DRILL DOWN VIEW */}
      {showDetailModal && selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950 bg-opacity-80 p-4">
          <div className="relative w-full max-w-lg glass-panel rounded-2xl shadow-2xl p-6 border border-slate-800 animate-fade-in">
            
            {/* Modal close */}
            <button
              onClick={() => {
                setShowDetailModal(false);
                setSelectedInvoice(null);
              }}
              className="absolute top-4 right-4 p-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Modal title */}
            <div className="flex items-center gap-2 pb-4 border-b border-slate-850">
              <FileText className="w-5 h-5 text-emerald-400" />
              <div>
                <h3 className="font-bold text-sm text-slate-200">Chi tiết Hóa đơn {selectedInvoice._id}</h3>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                  Lập lúc: {new Date(selectedInvoice.createdDate).toLocaleString()}
                </p>
              </div>
            </div>

            {/* General context */}
            <div className="grid grid-cols-2 gap-4 py-4 border-b border-slate-850 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Thông tin nhân viên</span>
                <div className="flex items-center gap-1.5 text-slate-300">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>{getEmployeeName(selectedInvoice.employeeId)}</span>
                </div>
                <span className="text-[10px] font-mono text-slate-500 block">Mã NV: {selectedInvoice.employeeId}</span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Thông tin khách hàng</span>
                <div className="flex items-center gap-1.5 text-slate-300">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>{getCustomerName(selectedInvoice.customerId)}</span>
                </div>
                <span className="text-[10px] font-mono text-slate-500 block">SĐT: {getCustomerPhone(selectedInvoice.customerId)}</span>
              </div>
            </div>

            {/* Items details table */}
            <div className="py-4 border-b border-slate-850">
              <span className="text-[10px] uppercase font-bold text-slate-500 block mb-3 pl-1">Danh sách sản phẩm mua</span>
              <div className="max-h-48 overflow-y-auto space-y-2.5 pr-1.5">
                {selectedInvoice.details.map((item, idx) => {
                  const productObj = products.find(p => p._id === item.productId);
                  const unitName = productObj ? productObj.units.find(u => u.unitId === item.unitId)?.name : 'Viên';
                  return (
                    <div key={idx} className="flex justify-between items-center p-3 rounded-lg border border-slate-850 bg-slate-950/40 text-xs">
                      <div>
                        <span className="font-semibold text-slate-200 leading-tight block">
                          {productObj ? productObj.name.split(' (')[0] : 'Sản phẩm'}
                        </span>
                        <div className="flex gap-2 text-[10px] text-slate-400 mt-1">
                          <span>ĐVT: {unitName}</span>
                          <span>Đơn giá: {item.price.toLocaleString()}đ</span>
                          <span>SL: {item.quantity}</span>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-slate-200">
                        {(item.price * item.quantity).toLocaleString()}đ
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Totals & Payments summaries */}
            <div className="pt-4 space-y-2.5 text-xs">
              
              {selectedInvoice.redeemedPoints > 0 && (
                <div className="flex justify-between text-yellow-500 font-medium">
                  <span>Khấu trừ điểm tích lũy:</span>
                  <span className="font-mono">-{ (selectedInvoice.redeemedPoints * 1000).toLocaleString() }đ</span>
                </div>
              )}

              <div className="flex justify-between text-slate-100 font-bold text-sm">
                <span>Tổng tiền thực nhận:</span>
                <span className="font-mono text-emerald-400 text-base">
                  {selectedInvoice.totalAmount.toLocaleString()}đ
                </span>
              </div>

              <div className="flex justify-between items-center border-t border-slate-850 pt-3 text-[10px] text-slate-500">
                <span className="flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5" />
                  Phương thức: <strong className="text-slate-400">{selectedInvoice.isBankTransfer ? 'Chuyển khoản' : 'Tiền mặt'}</strong>
                </span>

                {selectedInvoice.pointsEarned !== undefined && (
                  <span className="flex items-center gap-1 text-emerald-500">
                    <Check className="w-3.5 h-3.5" />
                    Tích lũy hóa đơn: <strong>+{selectedInvoice.pointsEarned} điểm</strong>
                  </span>
                )}
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default History;
