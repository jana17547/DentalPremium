import { useState } from "react";
import { 
  CalendarIcon as CalendarIconOutline, 
  FunnelIcon as FilterIconOutline, 
  ArrowDownTrayIcon as DownloadIconOutline,
  UsersIcon as UsersIconOutline,
  CurrencyDollarIcon as CashIconOutline,
  ClockIcon as ClockIconOutline,
  ArrowTrendingUpIcon as TrendingUpIconOutline 
} from "@heroicons/react/24/outline";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import BarChartOne from "../components/charts/bar/BarChartOne";
import LineChartOne from "../components/charts/line/LineChartOne";

interface PageMetaProps {
  title: string;
  description: string;
}

const PageMeta = ({ title, description }: PageMetaProps) => {
  // Ovdje možete implementirati SEO meta tagove, npr. sa react-helmet
  return null;
};

const ReportsPage: React.FC = () => {
  // Stanje za izbor datuma
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([null, null]);
  const [startDate, endDate] = dateRange;
  // Aktivni tab: 'financial', 'patients', 'appointments', 'inventory'
  const [activeTab, setActiveTab] = useState("financial");
  const [exportFormat, setExportFormat] = useState("pdf");

  // Primer podataka za grafikone
  const revenueData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Maj', 'Jun'],
    datasets: [
      {
        label: 'Prihod',
        data: [12000, 19000, 3000, 5000, 2000, 30000],
        borderColor: 'rgba(99, 102, 241, 1)',
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
      },
    ],
  };

  const appointmentData = {
    labels: ['Preventivni', 'Restorativni', 'Hirurški', 'Ortodoncijski', 'Estetski'],
    datasets: [
      {
        label: 'Pregledi',
        data: [120, 78, 45, 32, 28],
        backgroundColor: [
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(139, 92, 246, 0.8)',
        ],
      },
    ],
  };

  const patientStats = {
    labels: ['Novi', 'Povratni', 'Neaktivni'],
    datasets: [
      {
        data: [45, 30, 25],
        backgroundColor: [
          'rgba(16, 185, 129, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(156, 163, 175, 0.8)',
        ],
      },
    ],
  };

  const kpiData = [
    { 
      title: "Ukupni prihod", 
      value: "1.240.500 RSD", 
      change: "+12,5%", 
      isPositive: true,
      icon: <CashIconOutline className="w-8 h-8 text-indigo-500" />
    },
    { 
      title: "Novi pacijenti", 
      value: "84", 
      change: "+8,2%", 
      isPositive: true,
      icon: <UsersIconOutline className="w-8 h-8 text-blue-500" />
    },
    { 
      title: "Prosečno vreme čekanja", 
      value: "12 min", 
      change: "-2,3%", 
      isPositive: true,
      icon: <ClockIconOutline className="w-8 h-8 text-green-500" />
    },
    { 
      title: "Otkazivanja", 
      value: "9%", 
      change: "+1,7%", 
      isPositive: false,
      icon: <TrendingUpIconOutline className="w-8 h-8 text-red-500" />
    },
  ];

  return (
    <div className="container mx-auto px-4 py-6">
      <PageMeta 
        title="Izveštaji | Premium Dental" 
        description="Sveobuhvatna analiza i izveštavanje rada ordinacije"
      />

      {/* Zaglavlje sa filterima */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Analitika ordinacije</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Uvidi i ključni pokazatelji rada vaše ordinacije
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative">
            <DatePicker
              selectsRange={true}
              startDate={startDate}
              endDate={endDate}
              onChange={(update) => setDateRange(update)}
              isClearable={true}
              placeholderText="Izaberite period"
              className="pl-10 pr-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white"
            />
            <CalendarIconOutline className="w-5 h-5 absolute left-3 top-2.5 text-gray-400" />
          </div>
          
          <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg">
            <FilterIconOutline className="w-5 h-5" />
            <span>Filteri</span>
          </button>
          
          <div className="relative">
            <select
              value={exportFormat}
              onChange={(e) => setExportFormat(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg"
            >
              <option value="pdf">PDF</option>
              <option value="csv">CSV</option>
              <option value="excel">Excel</option>
            </select>
            <DownloadIconOutline className="w-5 h-5 absolute right-3 top-2.5 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* KPI kartice */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {kpiData.map((kpi, index) => (
          <div 
            key={index} 
            className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700"
          >
            <div className="flex justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{kpi.title}</p>
                <p className="text-2xl font-bold mt-1 dark:text-white">{kpi.value}</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                {kpi.icon}
              </div>
            </div>
            <p className={`text-sm mt-3 ${kpi.isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {kpi.change} u odnosu na prethodni period
            </p>
          </div>
        ))}
      </div>

      {/* Tabovi */}
      <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
        <nav className="flex space-x-8">
          {['financial', 'patients', 'appointments', 'inventory'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab
                  ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
      </div>

      {/* Sadržaj taba */}
      <div className="space-y-8">
        {activeTab === "financial" && (
          <>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold dark:text-white">Trendovi prihoda</h2>
                <div className="flex gap-2">
                  <button className="px-3 py-1 text-xs bg-indigo-100 dark:bg-indigo-900/50 text-indigo-800 dark:text-indigo-200 rounded-full">
                    Mesečno
                  </button>
                  <button className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 rounded-full">
                    Kvartalno
                  </button>
                </div>
              </div>
              <div className="h-80">
                <LineChartOne data={revenueData} />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700">
                <h2 className="text-xl font-semibold mb-4 dark:text-white">Prihod po usluzi</h2>
                <div className="h-64">
                  <BarChartOne data={appointmentData} />
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700 flex items-center justify-center">
                <p className="text-gray-500 dark:text-gray-400">
                  Grafikon načina plaćanja nije dostupan.
                </p>
              </div>
            </div>
          </>
        )}

        {activeTab === "patients" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700">
              <h2 className="text-xl font-semibold mb-4 dark:text-white">Demografija pacijenata</h2>
              <div className="h-96">
                <BarChartOne data={{
                  labels: ['0-18', '19-30', '31-45', '46-60', '60+'],
                  datasets: [
                    {
                      label: 'Muškarci',
                      data: [12, 19, 8, 15, 7],
                      backgroundColor: 'rgba(59, 130, 246, 0.8)',
                    },
                    {
                      label: 'Žene',
                      data: [15, 22, 12, 18, 10],
                      backgroundColor: 'rgba(244, 114, 182, 0.8)',
                    },
                  ],
                }} />
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700">
              <h2 className="text-xl font-semibold mb-4 dark:text-white">Status pacijenata</h2>
              <div className="h-96 flex items-center justify-center text-gray-500 dark:text-gray-400">
                Grafikon statusa pacijenata nije dostupan.
              </div>
            </div>
          </div>
        )}

        {activeTab === "appointments" && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700">
              <h2 className="text-xl font-semibold mb-4 dark:text-white">Tipovi pregleda</h2>
              <div className="h-80">
                <BarChartOne data={appointmentData} />
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700">
              <h2 className="text-xl font-semibold mb-4 dark:text-white">Dnevni pregledi</h2>
              <div className="h-80">
                <LineChartOne data={{
                  labels: ['Pon', 'Uto', 'Sre', 'Čet', 'Pet', 'Sub'],
                  datasets: [
                    {
                      label: 'Zakazani',
                      data: [18, 22, 20, 25, 19, 8],
                      borderColor: 'rgba(16, 185, 129, 1)',
                      backgroundColor: 'rgba(16, 185, 129, 0.2)',
                    },
                    {
                      label: 'Obavljeni',
                      data: [16, 20, 18, 22, 17, 6],
                      borderColor: 'rgba(59, 130, 246, 1)',
                      backgroundColor: 'rgba(59, 130, 246, 0.2)',
                    },
                  ],
                }} />
              </div>
            </div>
          </div>
        )}

        {activeTab === "inventory" && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700">
              <h2 className="text-xl font-semibold mb-4 dark:text-white">Upotreba inventara</h2>
              <div className="h-80">
                <BarChartOne data={{
                  labels: ['Anestetici', 'Plombe', 'Krune', 'Implanti', 'Orto'],
                  datasets: [
                    {
                      label: 'Korišćeno',
                      data: [120, 78, 45, 32, 28],
                      backgroundColor: 'rgba(99, 102, 241, 0.8)',
                    },
                    {
                      label: 'Otpisano',
                      data: [12, 8, 5, 3, 2],
                      backgroundColor: 'rgba(239, 68, 68, 0.8)',
                    },
                  ],
                }} />
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700">
              <h2 className="text-xl font-semibold mb-4 dark:text-white">Stavke s niskim zalihama</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Stavka</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Kategorija</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Trenutne zalihe</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Nivo dopune</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {[
                      { item: 'Lidokain 2%', kategorija: 'Anestetici', stock: 8, reorder: 15 },
                      { item: 'Kompozitna smola', kategorija: 'Plombe', stock: 12, reorder: 20 },
                      { item: 'Zirkonijumske krune', kategorija: 'Protetika', stock: 5, reorder: 10 },
                      { item: 'Ortodontski žice', kategorija: 'Ortodontija', stock: 7, reorder: 15 },
                    ].map((red, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{red.item}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{red.kategorija}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{red.stock}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{red.reorder}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            red.stock <= red.reorder * 0.3 
                              ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-500'
                              : red.stock <= red.reorder * 0.6
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-500'
                              : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-500'
                          }`}>
                            {red.stock <= red.reorder * 0.3 ? 'Kritično' : red.stock <= red.reorder * 0.6 ? 'Nisko' : 'Dovoljno'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsPage;
