import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend, LabelList } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Download, Users, Clock, Phone, TrendingUp, BarChart3, Calendar, Timer, Zap, Activity, Target } from 'lucide-react';

const Dashboard = ({ data, onExport }) => {
  const [activeTab, setActiveTab] = useState('summary');
  const [animationKey, setAnimationKey] = useState(0);

  // אנימציה לכרטיסים
  useEffect(() => {
    setAnimationKey(prev => prev + 1);
  }, [data]);

  if (!data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-32 w-32 border-4 border-transparent bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-border"></div>
            <div className="absolute inset-2 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 rounded-full"></div>
            <div className="absolute inset-4 animate-pulse">
              <Activity className="h-16 w-16 text-blue-400 mx-auto" />
            </div>
          </div>
          <p className="text-white text-xl font-semibold hebrew-text mt-6 animate-pulse">טוען נתונים...</p>
          <div className="flex justify-center mt-4 space-x-1">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
          </div>
        </div>
      </div>
    );
  }

  const { summary, by_date, by_hour, by_agent, by_status, insights } = data;

  // צבעים דינמיים לגרפים
  const chartColors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#F97316', '#84CC16'];
  const gradientColors = [
    'from-blue-500 to-blue-600',
    'from-green-500 to-green-600', 
    'from-yellow-500 to-yellow-600',
    'from-red-500 to-red-600',
    'from-purple-500 to-purple-600',
    'from-cyan-500 to-cyan-600'
  ];

  // חישוב סיכומים נוספים
  const totalCalls = by_date?.reduce((sum, item) => sum + (item['מספר שיחות'] || 0), 0) || 0;
  const avgWaitTime = by_date?.length > 0 ? 
    (by_date.reduce((sum, item) => sum + (item['זמן המתנה ממוצע'] || 0), 0) / by_date.length).toFixed(2) : 0;
  const avgCallDuration = by_date?.length > 0 ? 
    (by_date.reduce((sum, item) => sum + (item['אורך שיחה ממוצע'] || 0), 0) / by_date.length).toFixed(2) : 0;
  const totalAgents = by_agent?.length || 0;

  // רכיב סיכום כללי משופר עם אנימציות
  const SummaryCards = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {[
        {
          title: 'סך השיחות',
          value: totalCalls.toLocaleString(),
          subtitle: 'שיחות בסך הכל',
          icon: Phone,
          color: 'blue',
          gradient: 'from-blue-500 to-blue-600',
          delay: '0s'
        },
        {
          title: 'זמן המתנה ממוצע',
          value: `${avgWaitTime} דק'`,
          subtitle: 'זמן המתנה ממוצע',
          icon: Clock,
          color: 'green',
          gradient: 'from-green-500 to-green-600',
          delay: '0.1s'
        },
        {
          title: 'אורך שיחה ממוצע',
          value: `${avgCallDuration} דק'`,
          subtitle: 'אורך שיחה ממוצע',
          icon: Timer,
          color: 'yellow',
          gradient: 'from-yellow-500 to-yellow-600',
          delay: '0.2s'
        },
        {
          title: 'מספר נציגים',
          value: totalAgents,
          subtitle: 'נציגים פעילים',
          icon: Users,
          color: 'purple',
          gradient: 'from-purple-500 to-purple-600',
          delay: '0.3s'
        }
      ].map((card, index) => (
        <Card 
          key={`${animationKey}-${index}`}
          className={`relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 hover:scale-105 animate-slide-up`}
          style={{animationDelay: card.delay}}
        >
          <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-10`}></div>
          <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${card.gradient} opacity-20 rounded-full -translate-y-10 translate-x-10`}></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="text-sm font-medium hebrew-text text-gray-600">{card.title}</CardTitle>
            <div className={`p-2 rounded-full bg-gradient-to-br ${card.gradient} shadow-lg`}>
              <card.icon className="h-5 w-5 text-white" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-3xl font-bold text-gray-900 mb-1 animate-count-up">{card.value}</div>
            <p className="text-xs text-gray-500 hebrew-text">{card.subtitle}</p>
            <div className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r ${card.gradient} w-full animate-progress`}></div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  // טבלה כללית משופרת
  const DataTable = ({ title, data, columns, icon, gradient }) => (
    <Card className="mb-6 border-0 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden">
      <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${gradient}`}></div>
      <CardHeader className="bg-gradient-to-r from-gray-50 to-white">
        <CardTitle className="hebrew-text flex items-center gap-3 text-xl">
          <div className={`p-2 rounded-full bg-gradient-to-br ${gradient}`}>
            {icon && React.createElement(icon, { className: "h-5 w-5 text-white" })}
          </div>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-gradient-to-r from-gray-100 to-gray-50 border-b-2 border-gray-200">
                {columns.map((col, index) => (
                  <th key={index} className="text-right p-4 font-bold text-gray-800 hebrew-text text-sm uppercase tracking-wide">
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data?.map((row, index) => (
                <tr key={index} className="border-b hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-200 group">
                  {columns.map((col, colIndex) => (
                    <td key={colIndex} className="p-4 text-right text-gray-900 group-hover:text-gray-800 transition-colors duration-200">
                      <span className="font-medium">
                        {typeof row[col.key] === 'number' ? 
                          (col.key.includes('זמן') || col.key.includes('אורך') ? 
                            `${row[col.key]?.toFixed(2) || 0} דקות` : 
                            row[col.key]?.toLocaleString() || 0
                          ) : 
                          row[col.key] || '-'
                        }
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );

  // גרף לפי תאריך משופר עם ערכים
  const DateChart = () => (
    <Card className="mb-6 border-0 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-600"></div>
      <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50">
        <CardTitle className="hebrew-text flex items-center gap-3 text-xl">
          <div className="p-2 rounded-full bg-gradient-to-br from-blue-500 to-purple-600">
            <Calendar className="h-5 w-5 text-white" />
          </div>
          ניתוח לפי תאריך
        </CardTitle>
        <CardDescription className="hebrew-text text-gray-600">
          מספר שיחות וזמני המתנה לפי יום
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={by_date} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.8}/>
                  <stop offset="100%" stopColor="#1E40AF" stopOpacity={0.6}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis 
                dataKey="תאריך תחילת שיחה" 
                tick={{ fontSize: 12, fill: '#6B7280' }}
                axisLine={{ stroke: '#D1D5DB' }}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: '#6B7280' }}
                axisLine={{ stroke: '#D1D5DB' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Legend />
              <Bar 
                dataKey="מספר שיחות" 
                fill="url(#barGradient)" 
                name="מספר שיחות"
                radius={[4, 4, 0, 0]}
              >
                <LabelList dataKey="מספר שיחות" position="top" style={{ fill: '#374151', fontWeight: 'bold', fontSize: '12px' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );

  // גרף כמות שיחות לפי שעה
  const HourCallsChart = () => (
    <Card className="mb-6 border-0 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
      <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardTitle className="hebrew-text flex items-center gap-3 text-xl">
          <div className="p-2 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600">
            <Phone className="h-5 w-5 text-white" />
          </div>
          כמות שיחות לפי שעה
        </CardTitle>
        <CardDescription className="hebrew-text text-gray-600">
          מספר השיחות בכל שעה במהלך היום
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={by_hour} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <defs>
                <linearGradient id="hourCallsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.8}/>
                  <stop offset="100%" stopColor="#1E40AF" stopOpacity={0.6}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis 
                dataKey="שעה" 
                tick={{ fontSize: 12, fill: '#6B7280' }}
                axisLine={{ stroke: '#D1D5DB' }}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: '#6B7280' }}
                axisLine={{ stroke: '#D1D5DB' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Legend />
              <Bar 
                dataKey="מספר שיחות" 
                fill="url(#hourCallsGradient)" 
                name="מספר שיחות"
                radius={[4, 4, 0, 0]}
              >
                <LabelList dataKey="מספר שיחות" position="top" style={{ fill: '#374151', fontWeight: 'bold', fontSize: '12px' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );

  // גרף זמן המתנה לפי שעה
  const HourWaitTimeChart = () => (
    <Card className="mb-6 border-0 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 to-teal-600"></div>
      <CardHeader className="bg-gradient-to-r from-green-50 to-teal-50">
        <CardTitle className="hebrew-text flex items-center gap-3 text-xl">
          <div className="p-2 rounded-full bg-gradient-to-br from-green-500 to-teal-600">
            <Clock className="h-5 w-5 text-white" />
          </div>
          זמן המתנה לפי שעה
        </CardTitle>
        <CardDescription className="hebrew-text text-gray-600">
          זמן המתנה הממוצע בכל שעה במהלך היום
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={by_hour} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <defs>
                <linearGradient id="hourWaitGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity={0.8}/>
                  <stop offset="100%" stopColor="#059669" stopOpacity={0.2}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis 
                dataKey="שעה" 
                tick={{ fontSize: 12, fill: '#6B7280' }}
                axisLine={{ stroke: '#D1D5DB' }}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: '#6B7280' }}
                axisLine={{ stroke: '#D1D5DB' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="זמן המתנה ממוצע" 
                stroke="#10B981" 
                strokeWidth={4} 
                name="זמן המתנה ממוצע (דק')"
                dot={{ fill: '#10B981', strokeWidth: 2, r: 6 }}
                activeDot={{ r: 8, stroke: '#10B981', strokeWidth: 2, fill: '#fff' }}
              >
                <LabelList 
                  dataKey="זמן המתנה ממוצע" 
                  position="top" 
                  style={{ fill: '#374151', fontWeight: 'bold', fontSize: '11px' }}
                  formatter={(value) => value ? `${parseFloat(value).toFixed(1)}` : '0'}
                />
              </Line>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );

  // גרף כמות שיחות לנציגים
  const AgentCallsChart = () => (
    <Card className="mb-6 border-0 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-600"></div>
      <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
        <CardTitle className="hebrew-text flex items-center gap-3 text-xl">
          <div className="p-2 rounded-full bg-gradient-to-br from-purple-500 to-pink-600">
            <Users className="h-5 w-5 text-white" />
          </div>
          כמות שיחות לכל נציג
        </CardTitle>
        <CardDescription className="hebrew-text text-gray-600">
          מספר השיחות שטיפל בהן כל נציג
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={by_agent} layout="horizontal" margin={{ top: 20, right: 30, left: 120, bottom: 5 }}>
              <defs>
                <linearGradient id="agentCallsGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                  <stop offset="100%" stopColor="#A855F7" stopOpacity={0.6}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis 
                type="number" 
                tick={{ fontSize: 12, fill: '#6B7280' }}
                axisLine={{ stroke: '#D1D5DB' }}
              />
              <YAxis 
                dataKey="שם הנציג המטפל" 
                type="category" 
                width={140} 
                tick={{ fontSize: 10, fill: '#6B7280' }}
                axisLine={{ stroke: '#D1D5DB' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Legend />
              <Bar 
                dataKey="כמות שיחות" 
                fill="url(#agentCallsGradient)" 
                name="כמות שיחות"
                radius={[0, 4, 4, 0]}
              >
                <LabelList dataKey="כמות שיחות" position="right" style={{ fill: '#374151', fontWeight: 'bold', fontSize: '12px' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );

  // גרף אורך שיחה לנציגים
  const AgentCallDurationChart = () => (
    <Card className="mb-6 border-0 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-red-600"></div>
      <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50">
        <CardTitle className="hebrew-text flex items-center gap-3 text-xl">
          <div className="p-2 rounded-full bg-gradient-to-br from-orange-500 to-red-600">
            <Timer className="h-5 w-5 text-white" />
          </div>
          אורך שיחה ממוצע לכל נציג
        </CardTitle>
        <CardDescription className="hebrew-text text-gray-600">
          אורך השיחה הממוצע בדקות לכל נציג
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={by_agent} layout="horizontal" margin={{ top: 20, right: 30, left: 120, bottom: 5 }}>
              <defs>
                <linearGradient id="agentDurationGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#F97316" stopOpacity={0.8}/>
                  <stop offset="100%" stopColor="#EA580C" stopOpacity={0.6}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis 
                type="number" 
                tick={{ fontSize: 12, fill: '#6B7280' }}
                axisLine={{ stroke: '#D1D5DB' }}
              />
              <YAxis 
                dataKey="שם הנציג המטפל" 
                type="category" 
                width={140} 
                tick={{ fontSize: 10, fill: '#6B7280' }}
                axisLine={{ stroke: '#D1D5DB' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Legend />
              <Bar 
                dataKey="אורך שיחה ממוצע" 
                fill="url(#agentDurationGradient)" 
                name="אורך שיחה ממוצע (דק')"
                radius={[0, 4, 4, 0]}
              >
                <LabelList 
                  dataKey="אורך שיחה ממוצע" 
                  position="right" 
                  style={{ fill: '#374151', fontWeight: 'bold', fontSize: '12px' }}
                  formatter={(value) => value ? `${parseFloat(value).toFixed(1)}` : '0'}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );

  // גרף סטטוס שיחות משופר
  const StatusChart = () => (
    <Card className="mb-6 border-0 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-red-600"></div>
      <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50">
        <CardTitle className="hebrew-text flex items-center gap-3 text-xl">
          <div className="p-2 rounded-full bg-gradient-to-br from-orange-500 to-red-600">
            <BarChart3 className="h-5 w-5 text-white" />
          </div>
          התפלגות סטטוס שיחות
        </CardTitle>
        <CardDescription className="hebrew-text text-gray-600">
          חלוקה לפי סוג טיפול
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <defs>
                {chartColors.map((color, index) => (
                  <linearGradient key={index} id={`pieGradient${index}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity={0.8}/>
                    <stop offset="100%" stopColor={color} stopOpacity={0.6}/>
                  </linearGradient>
                ))}
              </defs>
              <Pie
                data={by_status}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent, value }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="מספר שיחות"
                nameKey="סטטוס שיחה"
              >
                {by_status?.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={`url(#pieGradient${index % chartColors.length})`} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );

  // תובנות AI משופרות
  const InsightsCard = () => (
    <Card className="mb-6 border-0 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-blue-600"></div>
      <CardHeader className="bg-gradient-to-r from-cyan-50 to-blue-50">
        <CardTitle className="hebrew-text flex items-center gap-3 text-xl">
          <div className="p-2 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 animate-pulse">
            <Zap className="h-5 w-5 text-white" />
          </div>
          🤖 תובנות ומלצות AI
        </CardTitle>
        <CardDescription className="hebrew-text text-gray-600">
          ניתוח אוטומטי והמלצות לשיפור
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border-r-4 border-blue-400 p-6 rounded-lg shadow-inner">
          <p className="text-gray-800 leading-relaxed hebrew-text whitespace-pre-line text-lg">
            {insights}
          </p>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100" dir="rtl">
      <div className="w-full max-w-7xl mx-auto p-6 space-y-6">
        {/* כותרת וכפתור ייצוא משופרים */}
        <div className="flex justify-between items-center mb-8 animate-fade-in">
          <div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent hebrew-text mb-2">
              דשבורד ניתוח שיחות
            </h1>
            <p className="text-gray-600 text-xl hebrew-text">ניתוח מקיף של נתוני השיחות במוקד השירות</p>
          </div>
          <div className="flex gap-3">
            <Button 
              onClick={() => onExport('excel')} 
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <Download className="h-4 w-4 ml-2" />
              ייצוא Excel
            </Button>
            <Button 
              onClick={() => onExport('pdf')} 
              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <Download className="h-4 w-4 ml-2" />
              ייצוא PDF
            </Button>
          </div>
        </div>

        {/* כרטיסי סיכום */}
        <SummaryCards />

        {/* טאבים משופרים */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-6 bg-white shadow-lg rounded-xl p-1 border-0">
            {[
              { value: 'summary', label: 'סיכום כללי', icon: Target },
              { value: 'dates', label: 'לפי תאריך', icon: Calendar },
              { value: 'hours', label: 'לפי שעה', icon: Clock },
              { value: 'agents', label: 'נציגים', icon: Users },
              { value: 'insights', label: 'תובנות AI', icon: Zap }
            ].map((tab) => (
              <TabsTrigger 
                key={tab.value}
                value={tab.value} 
                className="hebrew-text flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-600 data-[state=active]:text-white transition-all duration-300 rounded-lg"
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="summary" className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <DateChart />
              <StatusChart />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <HourCallsChart />
              <HourWaitTimeChart />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <AgentCallsChart />
              <AgentCallDurationChart />
            </div>
          </TabsContent>

          <TabsContent value="dates" className="space-y-6 animate-fade-in">
            <DateChart />
            <DataTable 
              title="טבלת נתונים לפי תאריך"
              data={by_date}
              columns={[
                { header: 'תאריך', key: 'תאריך תחילת שיחה' },
                { header: 'מספר שיחות', key: 'מספר שיחות' },
                { header: 'זמן המתנה ממוצע', key: 'זמן המתנה ממוצע' },
                { header: 'זמן המתנה מקסימלי', key: 'זמן המתנה מקסימלי' },
                { header: 'אורך שיחה ממוצע', key: 'אורך שיחה ממוצע' }
              ]}
              icon={Calendar}
              gradient="from-blue-500 to-purple-600"
            />
          </TabsContent>

          <TabsContent value="hours" className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <HourCallsChart />
              <HourWaitTimeChart />
            </div>
            <DataTable 
              title="טבלת נתונים לפי שעה"
              data={by_hour}
              columns={[
                { header: 'שעה', key: 'שעה' },
                { header: 'מספר שיחות', key: 'מספר שיחות' },
                { header: 'זמן המתנה ממוצע', key: 'זמן המתנה ממוצע' },
                { header: 'זמן המתנה מקסימלי', key: 'זמן המתנה מקסימלי' },
                { header: 'אורך שיחה ממוצע', key: 'אורך שיחה ממוצע' }
              ]}
              icon={Clock}
              gradient="from-green-500 to-teal-600"
            />
          </TabsContent>

          <TabsContent value="agents" className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <AgentCallsChart />
              <AgentCallDurationChart />
            </div>
            <DataTable 
              title="טבלת ביצועי נציגים"
              data={by_agent}
              columns={[
                { header: 'שם הנציג', key: 'שם הנציג המטפל' },
                { header: 'כמות שיחות', key: 'כמות שיחות' },
                { header: 'אורך שיחה ממוצע', key: 'אורך שיחה ממוצע' },
                { header: 'דירוג ביצועים', key: 'performance_rating' }
              ]}
              icon={Users}
              gradient="from-purple-500 to-pink-600"
            />
            <DataTable 
              title="טבלת נתונים לפי סטטוס"
              data={by_status}
              columns={[
                { header: 'סטטוס שיחה', key: 'סטטוס שיחה' },
                { header: 'מספר שיחות', key: 'מספר שיחות' },
                { header: 'זמן המתנה ממוצע', key: 'זמן המתנה ממוצע' },
                { header: 'אורך שיחה ממוצע', key: 'אורך שיחה ממוצע' }
              ]}
              icon={BarChart3}
              gradient="from-orange-500 to-red-600"
            />
          </TabsContent>

          <TabsContent value="insights" className="space-y-6 animate-fade-in">
            <InsightsCard />
          </TabsContent>
        </Tabs>
      </div>
      
      {/* CSS אנימציות מותאמות אישית */}
      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes count-up {
          from { transform: scale(0.8); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        
        @keyframes progress {
          from { width: 0%; }
          to { width: 100%; }
        }
        
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
        
        .animate-slide-up {
          animation: slide-up 0.8s ease-out;
        }
        
        .animate-count-up {
          animation: count-up 0.5s ease-out;
        }
        
        .animate-progress {
          animation: progress 1.5s ease-out;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;

