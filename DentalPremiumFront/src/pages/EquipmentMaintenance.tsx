import { useState } from "react";
import { PlusIcon, TrashIcon, PencilIcon, StarIcon, WrenchIcon, ClockIcon } from "@heroicons/react/24/outline";
import { Modal } from "../components/ui/modal";
import PageMeta from "../components/common/PageMeta";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

type EquipmentStatus = "active" | "maintenance" | "out_of_service";

type Equipment = {
  id: string;
  name: string;
  type: string;
  serialNumber: string;
  purchaseDate: Date;
  lastMaintenance: Date;
  nextMaintenance: Date;
  status: EquipmentStatus;
  maintenanceHistory: MaintenanceRecord[];
};

type MaintenanceRecord = {
  id: string;
  date: Date;
  technician: string;
  description: string;
  cost: number;
  partsReplaced: string[];
};

const initialEquipment: Equipment[] = [
  {
    id: "EQ-001",
    name: "Stomatološka stolica",
    type: "Stolica",
    serialNumber: "SN-2023-001",
    purchaseDate: new Date(2023, 0, 15),
    lastMaintenance: new Date(2023, 5, 20),
    nextMaintenance: new Date(2023, 11, 20),
    status: "active",
    maintenanceHistory: [
      {
        id: "MH-001",
        date: new Date(2023, 5, 20),
        technician: "Dental Tech Solutions",
        description: "Redovno održavanje i zamena filtera",
        cost: 15000,
        partsReplaced: ["Filter", "Ulje za pumpu"]
      }
    ]
  },
  {
    id: "EQ-002",
    name: "RTG aparat",
    type: "Dijagnostička oprema",
    serialNumber: "SN-2022-045",
    purchaseDate: new Date(2022, 8, 10),
    lastMaintenance: new Date(2023, 2, 15),
    nextMaintenance: new Date(2023, 8, 15),
    status: "active",
    maintenanceHistory: []
  },
  {
    id: "EQ-003",
    name: "Autoklav",
    type: "Sterilizaciona oprema",
    serialNumber: "SN-2021-112",
    purchaseDate: new Date(2021, 11, 5),
    lastMaintenance: new Date(2023, 3, 10),
    nextMaintenance: new Date(2023, 9, 10),
    status: "maintenance",
    maintenanceHistory: [
      {
        id: "MH-002",
        date: new Date(2023, 3, 10),
        technician: "MedTech Service",
        description: "Popravka grejača i kalibracija",
        cost: 32000,
        partsReplaced: ["Grejač"]
      }
    ]
  }
];

const EquipmentMaintenance = () => {
  const [equipment, setEquipment] = useState<Equipment[]>(initialEquipment);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [] = useState<MaintenanceRecord | null>(null);
  const [editData, setEditData] = useState<Partial<Equipment>>({});
  const [maintenanceData, setMaintenanceData] = useState<Omit<MaintenanceRecord, 'id'>>({
    date: new Date(),
    technician: "",
    description: "",
    cost: 0,
    partsReplaced: []
  });
  const [activeFilter, setActiveFilter] = useState("all");

  // Filter equipment
  const filteredEquipment = equipment.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         item.type.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeFilter === "needs_maintenance") {
      return matchesSearch && new Date(item.nextMaintenance) <= new Date();
    } else if (activeFilter === "in_maintenance") {
      return matchesSearch && item.status === "maintenance";
    } else if (activeFilter === "out_of_service") {
      return matchesSearch && item.status === "out_of_service";
    }
    return matchesSearch;
  });

  // CRUD operations
  const handleSaveEquipment = () => {
    if (selectedEquipment) {
      const updatedEquipment: Equipment = {
        ...selectedEquipment,
        ...editData,
        status: editData.status as EquipmentStatus || selectedEquipment.status
      };
      
      setEquipment(equipment.map(item => 
        item.id === selectedEquipment.id ? updatedEquipment : item
      ));
    } else {
      const newEquipment: Equipment = {
        id: `EQ-${String(equipment.length + 1).padStart(3, '0')}`,
        name: editData.name || "",
        type: editData.type || "",
        serialNumber: editData.serialNumber || "",
        purchaseDate: editData.purchaseDate || new Date(),
        lastMaintenance: editData.lastMaintenance || new Date(),
        nextMaintenance: editData.nextMaintenance || new Date(),
        status: "active",
        maintenanceHistory: []
      };
      setEquipment([...equipment, newEquipment]);
    }
    setIsModalOpen(false);
    setEditData({});
  };

  const handleSaveMaintenance = () => {
    if (!selectedEquipment) return;

    const newRecord: MaintenanceRecord = {
      id: `MH-${String(selectedEquipment.maintenanceHistory.length + 1).padStart(3, '0')}`,
      date: maintenanceData.date,
      technician: maintenanceData.technician,
      description: maintenanceData.description,
      cost: maintenanceData.cost,
      partsReplaced: maintenanceData.partsReplaced
    };

    const updatedEquipment: Equipment = {
      ...selectedEquipment,
      lastMaintenance: newRecord.date,
      nextMaintenance: new Date(newRecord.date.getFullYear(), newRecord.date.getMonth() + 6, newRecord.date.getDate()),
      status: "active",
      maintenanceHistory: [...selectedEquipment.maintenanceHistory, newRecord]
    };

    setEquipment(equipment.map(item => 
      item.id === selectedEquipment.id ? updatedEquipment : item
    ));
    setIsMaintenanceModalOpen(false);
    setMaintenanceData({
      date: new Date(),
      technician: "",
      description: "",
      cost: 0,
      partsReplaced: []
    });
  };

  const handleDelete = () => {
    if (selectedEquipment) {
      setEquipment(equipment.filter(item => item.id !== selectedEquipment.id));
      setIsDeleteModalOpen(false);
    }
  };


  return (
    <div className="container mx-auto p-4 lg:p-6">
      <PageMeta title="Održavanje Opreme | Premium Dental" description="Upravljanje stomatološkom opremom i održavanjem" />
      
      {/* Header section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Održavanje Opreme</h1>
        <div className="flex items-center gap-4 text-gray-600 dark:text-gray-300">
          <div className="flex items-center gap-2">
            <WrenchIcon className="w-5 h-5" />
            <span>Ukupno uređaja: {equipment.length}</span>
          </div>
          <div className="flex items-center gap-2 text-yellow-600 dark:text-yellow-400">
            <ClockIcon className="w-5 h-5" />
            <span>Za održavanje: {equipment.filter(e => new Date(e.nextMaintenance) <= new Date()).length}</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Pretraži opremu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <StarIcon className="w-5 h-5 absolute left-4 top-4 text-gray-400 dark:text-gray-300" />
        </div>
        <button
          onClick={() => {
            setSelectedEquipment(null);
            setEditData({});
            setIsModalOpen(true);
          }}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
        >
          <PlusIcon className="w-5 h-5" />
          Dodaj Opremu
        </button>
      </div>

      {/* Filters */}
      <div className="mb-6 flex overflow-x-auto">
        <button
          onClick={() => setActiveFilter("all")}
          className={`px-4 py-2 whitespace-nowrap ${activeFilter === "all" ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400'}`}
        >
          Sva Oprema
        </button>
        <button
          onClick={() => setActiveFilter("needs_maintenance")}
          className={`px-4 py-2 whitespace-nowrap ${activeFilter === "needs_maintenance" ? 'border-b-2 border-yellow-500 text-yellow-600 dark:text-yellow-400' : 'text-gray-600 dark:text-gray-400'}`}
        >
          Za Održavanje
        </button>
        <button
          onClick={() => setActiveFilter("in_maintenance")}
          className={`px-4 py-2 whitespace-nowrap ${activeFilter === "in_maintenance" ? 'border-b-2 border-orange-500 text-orange-600 dark:text-orange-400' : 'text-gray-600 dark:text-gray-400'}`}
        >
          U Održavanju
        </button>
        <button
          onClick={() => setActiveFilter("out_of_service")}
          className={`px-4 py-2 whitespace-nowrap ${activeFilter === "out_of_service" ? 'border-b-2 border-red-500 text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-gray-400'}`}
        >
          Van Upotrebe
        </button>
      </div>

      {/* Equipment table */}
      <div className="rounded-xl shadow-lg overflow-hidden dark:bg-gray-800">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Naziv</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Tip</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Serijski Broj</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Zadnje Održavanje</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Sledeće Održavanje</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Status</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Akcije</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredEquipment.map((item) => {
              const needsMaintenance = new Date(item.nextMaintenance) <= new Date();
              const daysUntilMaintenance = Math.ceil(
                (new Date(item.nextMaintenance).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
              );

              return (
                <tr 
                  key={item.id} 
                  className={`hover:bg-gray-50 dark:hover:bg-gray-700 ${
                    needsMaintenance ? 'bg-yellow-50 dark:bg-yellow-900/20' : ''
                  }`}
                >
                  <td className="px-6 py-4 font-medium text-gray-800 dark:text-white">{item.name}</td>
                  <td className="px-6 py-4 text-gray-700 dark:text-gray-300">{item.type}</td>
                  <td className="px-6 py-4 text-gray-700 dark:text-gray-300">{item.serialNumber}</td>
                  <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                    {item.lastMaintenance.toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`${
                        needsMaintenance ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'
                      }`}>
                        {item.nextMaintenance.toLocaleDateString()}
                      </span>
                      {!needsMaintenance && (
                        <span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                          {daysUntilMaintenance}d
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      item.status === "active" 
                        ? 'bg-green-100 text-green-800 dark:bg-green-800/30 dark:text-green-500' 
                        : item.status === "maintenance" 
                        ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800/30 dark:text-yellow-500' 
                        : 'bg-red-100 text-red-800 dark:bg-red-800/30 dark:text-red-500'
                    }`}>
                      {item.status === "active" ? "Aktivna" : 
                       item.status === "maintenance" ? "U održavanju" : "Van upotrebe"}
                    </span>
                  </td>
                  <td className="px-6 py-4 flex gap-2">
                    <button
                      onClick={() => {
                        setSelectedEquipment(item);
                        setIsMaintenanceModalOpen(true);
                      }}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg text-blue-600 dark:text-blue-400"
                      title="Dodaj održavanje"
                    >
                      <WrenchIcon className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedEquipment(item);
                        setEditData(item);
                        setIsModalOpen(true);
                      }}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg text-blue-600 dark:text-blue-400"
                    >
                      <PencilIcon className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedEquipment(item);
                        setIsDeleteModalOpen(true);
                      }}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg text-red-600 dark:text-red-400"
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Statistics */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-800 dark:text-white">Aktivna oprema</h3>
            <WrenchIcon className="w-6 h-6 text-green-500" />
          </div>
          <p className="text-2xl font-bold mt-2 dark:text-white">
            {equipment.filter(e => e.status === "active").length}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-800 dark:text-white">Za održavanje</h3>
            <ClockIcon className="w-6 h-6 text-yellow-500" />
          </div>
          <p className="text-2xl font-bold mt-2 dark:text-white">
            {equipment.filter(e => new Date(e.nextMaintenance) <= new Date()).length}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-800 dark:text-white">Van upotrebe</h3>
            <WrenchIcon className="w-6 h-6 text-red-500" />
          </div>
          <p className="text-2xl font-bold mt-2 dark:text-white">
            {equipment.filter(e => e.status === "out_of_service").length}
          </p>
        </div>
      </div>

      {/* Equipment modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} className="max-w-2xl dark:bg-gray-800">
        <div className="p-6 space-y-6">
          <h3 className="text-2xl font-bold dark:text-white">
            {selectedEquipment ? 'Izmeni Opremu' : 'Dodaj Novu Opremu'}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block mb-2 text-sm font-medium dark:text-gray-200">Naziv*</label>
              <input
                value={editData.name || ""}
                onChange={(e) => setEditData({...editData, name: e.target.value})}
                className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              />
            </div>
            
            <div>
              <label className="block mb-2 text-sm font-medium dark:text-gray-200">Tip*</label>
              <select
                value={editData.type || ""}
                onChange={(e) => setEditData({...editData, type: e.target.value})}
                className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              >
                <option value="">Izaberi tip</option>
                <option value="Stolica">Stolica</option>
                <option value="Dijagnostička oprema">Dijagnostička oprema</option>
                <option value="Sterilizaciona oprema">Sterilizaciona oprema</option>
                <option value="Instrumenti">Instrumenti</option>
                <option value="Ostalo">Ostalo</option>
              </select>
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium dark:text-gray-200">Serijski broj*</label>
              <input
                value={editData.serialNumber || ""}
                onChange={(e) => setEditData({...editData, serialNumber: e.target.value})}
                className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium dark:text-gray-200">Datum kupovine*</label>
              <DatePicker
                selected={editData.purchaseDate ? new Date(editData.purchaseDate) : new Date()}
                onChange={(date: Date | null) => {
                  if (date) {
                    setEditData({...editData, purchaseDate: date});
                  }
                }}
                className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium dark:text-gray-200">Zadnje održavanje*</label>
              <DatePicker
                selected={editData.lastMaintenance ? new Date(editData.lastMaintenance) : new Date()}
                onChange={(date: Date | null) => {
                  if (date) {
                    setEditData({...editData, lastMaintenance: date});
                  }
                }}
                className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium dark:text-gray-200">Sledeće održavanje*</label>
              <DatePicker
                selected={editData.nextMaintenance ? new Date(editData.nextMaintenance) : new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000)}
                onChange={(date: Date | null) => {
                  if (date) {
                    setEditData({...editData, nextMaintenance: date});
                  }
                }}
                className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium dark:text-gray-200">Status*</label>
              <select
                value={editData.status || "active"}
                onChange={(e) => setEditData({...editData, status: e.target.value as EquipmentStatus})}
                className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                <option value="active">Aktivna</option>
                <option value="maintenance">U održavanju</option>
                <option value="out_of_service">Van upotrebe</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-4 mt-6">
            <button
              onClick={() => setIsModalOpen(false)}
              className="px-6 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg"
            >
              Otkaži
            </button>
            <button
              onClick={handleSaveEquipment}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
            >
              {selectedEquipment ? 'Sačuvaj Izmene' : 'Dodaj Opremu'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Maintenance modal */}
      <Modal isOpen={isMaintenanceModalOpen} onClose={() => setIsMaintenanceModalOpen(false)} className="max-w-2xl dark:bg-gray-800">
        <div className="p-6 space-y-6">
          <h3 className="text-2xl font-bold dark:text-white">
            Evidencija Održavanja: {selectedEquipment?.name}
          </h3>
          
          <div className="space-y-6">
            <div>
              <label className="block mb-2 text-sm font-medium dark:text-gray-200">Datum održavanja*</label>
              <DatePicker
                selected={maintenanceData.date}
                onChange={(date: Date | null) => {
                  if (date) {
                    setMaintenanceData({...maintenanceData, date});
                  }
                }}
                className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium dark:text-gray-200">Tehničar/Servis*</label>
              <input
                value={maintenanceData.technician}
                onChange={(e) => setMaintenanceData({...maintenanceData, technician: e.target.value})}
                className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium dark:text-gray-200">Opis intervencije*</label>
              <textarea
                value={maintenanceData.description}
                onChange={(e) => setMaintenanceData({...maintenanceData, description: e.target.value})}
                className="w-full p-2 border rounded-lg h-32 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block mb-2 text-sm font-medium dark:text-gray-200">Cena (RSD)*</label>
                <input
                  type="number"
                  value={maintenanceData.cost}
                  onChange={(e) => setMaintenanceData({...maintenanceData, cost: Number(e.target.value)})}
                  className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium dark:text-gray-200">Zamenjeni delovi</label>
                <input
                  value={maintenanceData.partsReplaced.join(", ")}
                  onChange={(e) => setMaintenanceData({...maintenanceData, partsReplaced: e.target.value.split(",").map(s => s.trim())})}
                  className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="Delovi odvojeni zarezom"
                />
              </div>
            </div>

            {selectedEquipment?.maintenanceHistory && selectedEquipment.maintenanceHistory.length > 0 && (
              <div className="mt-6">
                <h4 className="text-lg font-medium mb-4 dark:text-white">Istorija Održavanja</h4>
                <div className="space-y-4">
                  {selectedEquipment.maintenanceHistory.map(record => (
                    <div key={record.id} className="p-4 border rounded-lg dark:border-gray-700">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium dark:text-white">{record.date.toLocaleDateString()} - {record.technician}</p>
                          <p className="text-gray-600 dark:text-gray-300">{record.description}</p>
                          {record.partsReplaced.length > 0 && (
                            <p className="text-sm mt-2">
                              <span className="font-medium">Zamenjeni delovi:</span> {record.partsReplaced.join(", ")}
                            </p>
                          )}
                        </div>
                        <p className="font-bold dark:text-white">{record.cost.toFixed(2)} RSD</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-4 mt-6">
            <button
              onClick={() => setIsMaintenanceModalOpen(false)}
              className="px-6 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg"
            >
              Otkaži
            </button>
            <button
              onClick={handleSaveMaintenance}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
            >
              Sačuvaj Održavanje
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete modal */}
      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} className="max-w-md dark:bg-gray-800">
        <div className="p-6 text-center">
          <TrashIcon className="w-16 h-16 mx-auto text-red-500 mb-4" />
          <h3 className="text-xl font-bold mb-2 dark:text-white">Obriši Opremu</h3>
          <p className="mb-4 text-gray-600 dark:text-gray-400">
            Da li ste sigurni da želite da trajno obrišete opremu {selectedEquipment?.name}?
          </p>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-6 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg"
            >
              Otkaži
            </button>
            <button
              onClick={handleDelete}
              className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg"
            >
              Obriši
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default EquipmentMaintenance;