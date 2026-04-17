import React, { useEffect, useState } from 'react';
import { Activity, Server, AlertCircle, Clock, ArrowRightLeft } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

function App() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
      const response = await fetch(`${API_URL}/observability/logs`);
      if (response.ok) {
        const data = await response.json();
        setLogs(data);
      }
    } catch (error) {
      console.error('Error fetching logs', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 3000); // Poll every 3 seconds
    return () => clearInterval(interval);
  }, []);

  const totalRequests = logs.length;
  const errorRequests = logs.filter(log => log.statusCode >= 400).length;
  const avgResponseTime = logs.length > 0 
    ? Math.round(logs.reduce((acc, log) => acc + log.executionTimeMs, 0) / logs.length) 
    : 0;

  // Chart data
  const chartData = [...logs].reverse().slice(-20).map(log => ({
    time: new Date(log.timestamp).toLocaleTimeString(),
    responseMs: log.executionTimeMs,
    service: log.serviceName
  }));

  const serviceDistribution = Object.values(logs.reduce((acc, log) => {
    if (!acc[log.serviceName]) acc[log.serviceName] = { name: log.serviceName, value: 0 };
    acc[log.serviceName].value += 1;
    return acc;
  }, {}));

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Activity className="text-emerald-400 w-8 h-8" />
              Observability Dashboard
            </h1>
            <p className="text-slate-400 mt-2">Real-time microservice proxy monitoring and logging</p>
          </div>
          <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-full border border-slate-700">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <span className="text-sm font-medium">Live Connection</span>
          </div>
        </header>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-800/50 border border-slate-700/50 p-6 rounded-2xl backdrop-blur-sm shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-400 font-medium">Total Requests</h3>
              <ArrowRightLeft className="text-blue-400 w-5 h-5" />
            </div>
            <p className="text-4xl font-bold text-white">{totalRequests}</p>
          </div>
          
          <div className="bg-slate-800/50 border border-slate-700/50 p-6 rounded-2xl backdrop-blur-sm shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-400 font-medium">Avg Response Time</h3>
              <Clock className="text-amber-400 w-5 h-5" />
            </div>
            <p className="text-4xl font-bold text-white">{avgResponseTime} <span className="text-lg text-slate-500 font-normal">ms</span></p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700/50 p-6 rounded-2xl backdrop-blur-sm shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-400 font-medium">Error Rate</h3>
              <AlertCircle className="text-rose-400 w-5 h-5" />
            </div>
            <p className="text-4xl font-bold text-white">{errorRequests}</p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-800/50 border border-slate-700/50 p-6 rounded-2xl backdrop-blur-sm shadow-xl">
            <h3 className="text-lg font-medium text-white mb-6">Response Time History (Last 20)</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} tickMargin={10} />
                  <YAxis stroke="#94a3b8" fontSize={12} unit="ms" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '0.5rem' }}
                    itemStyle={{ color: '#e2e8f0' }}
                  />
                  <Line type="monotone" dataKey="responseMs" stroke="#34d399" strokeWidth={3} dot={{ r: 4, fill: '#34d399', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700/50 p-6 rounded-2xl backdrop-blur-sm shadow-xl">
            <h3 className="text-lg font-medium text-white mb-6">Requests by Service</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={serviceDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip cursor={{fill: '#334155'}} contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '0.5rem' }} />
                  <Bar dataKey="value" fill="#60a5fa" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Logs Table */}
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl backdrop-blur-sm shadow-xl overflow-hidden">
          <div className="p-6 border-b border-slate-700/50 flex justify-between items-center">
            <h3 className="text-lg font-medium text-white">Recent Audit Logs</h3>
            <button onClick={fetchLogs} className="text-sm bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-lg transition-colors">
              Refresh manually
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-800/80 text-slate-400">
                <tr>
                  <th className="px-6 py-4 font-medium">Timestamp</th>
                  <th className="px-6 py-4 font-medium">Service</th>
                  <th className="px-6 py-4 font-medium">Method</th>
                  <th className="px-6 py-4 font-medium">Path</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Latency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {loading && logs.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-slate-500">Loading audit logs...</td>
                  </tr>
                ) : logs.slice(0, 15).map((log) => (
                  <tr key={log.id} className="hover:bg-slate-700/20 transition-colors">
                    <td className="px-6 py-4 text-slate-400">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        <Server className="w-3 h-3 mr-1" />
                        {log.serviceName}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-mono text-xs px-2 py-1 rounded bg-slate-800 ${
                        log.method === 'GET' ? 'text-emerald-400' : 
                        log.method === 'POST' ? 'text-amber-400' : 'text-slate-300'
                      }`}>
                        {log.method}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-300">{log.path}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        log.statusCode >= 200 && log.statusCode < 300 ? 'bg-emerald-500/10 text-emerald-400' :
                        log.statusCode >= 400 ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-500/10 text-slate-400'
                      }`}>
                        {log.statusCode}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-300">
                      {log.executionTimeMs} ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;
