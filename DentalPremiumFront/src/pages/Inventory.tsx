import { useState } from "react";
import { PlusIcon, TrashIcon, PencilIcon, StarIcon, CubeIcon, ArrowPathIcon, ChartBarIcon } from "@heroicons/react/24/outline";
import { Modal } from "../components/ui/modal";
import PageMeta from "../components/common/PageMeta";

type InventoryItem = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  minQuantity: number;
  supplier: string;
  lastRestocked: Date;
  price: number;
  location: string;
  barcode?: string;
};

const initialInventory: InventoryItem[] = [
  {
    id: "INV-001",
    name: "Anestetik Lidokain",
    category: "Lekovi",
    quantity: 25,
    minQuantity: 10,
    supplier: "Dental Pharma",
    lastRestocked: new Date(2023, 5, 15),
    price: 1200,
    location: "Soba 1, Polica A3",
    barcode: "123456789012"
  },
  {
    id: "INV-002",
    name: "Kompozitni materijal",
    category: "Materijali",
    quantity: 42,
    minQuantity: 20,
    supplier: "Dental Tech",
    lastRestocked: new Date(2023, 6, 1),
    price: 3500,
    location: "Soba 2, Polica B1"
  },
  {
    id: "INV-003",
    name: "Stomatološke igle",
    category: "Pribor",
    quantity: 150,
    minQuantity: 50,
    supplier: "MedInstruments",
    lastRestocked: new Date(2023, 6, 10),
    price: 250,
    location: "Soba 1, Polica C2",
    barcode: "987654321098"
  }
];

const Inventory = () => {
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [editData, setEditData] = useState<Partial<InventoryItem>>({});
  const [activeTab, setActiveTab] = useState("all");

  // Filtriraj inventar
  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         item.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeTab === "low") {
      return matchesSearch && item.quantity <= item.minQuantity;
    } else if (activeTab === "dental") {
      return matchesSearch && item.category === "Materijali";
    } else if (activeTab === "drugs") {
      return matchesSearch && item.category === "Lekovi";
    }
    return matchesSearch;
  });

  // CRUD operacije
  const handleSaveItem = () => {
    if (selectedItem) {
      setInventory(inventory.map(item => 
        item.id === selectedItem.id ? { ...item, ...editData } : item
      ));
    } else {
      const newItem: InventoryItem = {
        id: `INV-${String(inventory.length + 1).padStart(3, '0')}`,
        name: editData.name || "",
        category: editData.category || "",
        quantity: editData.quantity || 0,
        minQuantity: editData.minQuantity || 5,
        supplier: editData.supplier || "",
        lastRestocked: editData.lastRestocked || new Date(),
        price: editData.price || 0,
        location: editData.location || "",
        barcode: editData.barcode
      };
      setInventory([...inventory, newItem]);
    }
    setIsModalOpen(false);
    setEditData({});
  };

  const handleDelete = () => {
    if (selectedItem) {
      setInventory(inventory.filter(item => item.id !== selectedItem.id));
      setIsDeleteModalOpen(false);
    }
  };

  const handleRestock = (id: string, amount: number) => {
    setInventory(inventory.map(item => 
      item.id === id ? { ...item, quantity: item.quantity + amount } : item
    ));
  };

  return (
    <div className="container mx-auto p-4 lg:p-6">
      <PageMeta title="Inventar | Premium Dental" description="Upravljanje zalihama u stomatološkoj ordinaciji" />
      
      {/* Header sekcija */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Upravljanje Inventarom</h1>
        <div className="flex items-center gap-4 text-gray-600 dark:text-gray-300">
          <div className="flex items-center gap-2">
            <CubeIcon className="w-5 h-5" />
            <span>Ukupno stavki: {inventory.length}</span>
          </div>
          <div className="flex items-center gap-2 text-red-500">
            <ArrowPathIcon className="w-5 h-5" />
            <span>Niska zaliha: {inventory.filter(i => i.quantity <= i.minQuantity).length}</span>
          </div>
        </div>
      </div>

      {/* Kontrole */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Pretraži inventar..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <StarIcon className="w-5 h-5 absolute left-4 top-4 text-gray-400 dark:text-gray-300" />
        </div>
        <button
          onClick={() => {
            setSelectedItem(null);
            setEditData({});
            setIsModalOpen(true);
          }}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
        >
          <PlusIcon className="w-5 h-5" />
          Dodaj Stavku
        </button>
      </div>

      {/* Tabovi za filtriranje */}
      <div className="mb-6 flex overflow-x-auto">
        <button
          onClick={() => setActiveTab("all")}
          className={`px-4 py-2 whitespace-nowrap ${activeTab === "all" ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400'}`}
        >
          Svi Artikli
        </button>
        <button
          onClick={() => setActiveTab("low")}
          className={`px-4 py-2 whitespace-nowrap ${activeTab === "low" ? 'border-b-2 border-red-500 text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-gray-400'}`}
        >
          Niske Zalihe
        </button>
        <button
          onClick={() => setActiveTab("dental")}
          className={`px-4 py-2 whitespace-nowrap ${activeTab === "dental" ? 'border-b-2 border-green-500 text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'}`}
        >
          Stomatološki Materijali
        </button>
        <button
          onClick={() => setActiveTab("drugs")}
          className={`px-4 py-2 whitespace-nowrap ${activeTab === "drugs" ? 'border-b-2 border-purple-500 text-purple-600 dark:text-purple-400' : 'text-gray-600 dark:text-gray-400'}`}
        >
          Lekovi
        </button>
      </div>

      {/* Tabela inventara */}
      <div className="rounded-xl shadow-lg overflow-hidden dark:bg-gray-800">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Naziv</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Kategorija</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Količina</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Dobavljač</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Cena</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Lokacija</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Akcije</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredInventory.map((item) => (
              <tr 
                key={item.id} 
                className={`hover:bg-gray-50 dark:hover:bg-gray-700 ${
                  item.quantity <= item.minQuantity ? 'bg-red-50 dark:bg-red-900/20' : ''
                }`}
              >
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-800 dark:text-white">{item.name}</div>
                  {item.barcode && (
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Barkod: {item.barcode}</div>
                  )}
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    item.category === "Lekovi" 
                      ? 'bg-purple-100 text-purple-800 dark:bg-purple-800/30 dark:text-purple-400' 
                      : item.category === "Materijali" 
                      ? 'bg-green-100 text-green-800 dark:bg-green-800/30 dark:text-green-400' 
                      : 'bg-blue-100 text-blue-800 dark:bg-blue-800/30 dark:text-blue-400'
                  }`}>
                    {item.category}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                      <div 
                        className={`h-2.5 rounded-full ${
                          item.quantity <= item.minQuantity 
                            ? 'bg-red-500' 
                            : item.quantity <= item.minQuantity * 2 
                            ? 'bg-yellow-500' 
                            : 'bg-green-500'
                        }`} 
                        style={{ width: `${Math.min(100, (item.quantity / (item.minQuantity * 3)) * 100)}%` }}
                      ></div>
                    </div>
                    <span className={`font-medium ${
                      item.quantity <= item.minQuantity ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'
                    }`}>
                      {item.quantity}/{item.minQuantity}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-700 dark:text-gray-300">{item.supplier}</td>
                <td className="px-6 py-4 text-gray-700 dark:text-gray-300">{item.price.toFixed(2)} RSD</td>
                <td className="px-6 py-4 text-gray-700 dark:text-gray-300">{item.location}</td>
                <td className="px-6 py-4 flex gap-2">
                  <button
                    onClick={() => handleRestock(item.id, 10)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg text-green-600 dark:text-green-400"
                    title="Dodaj 10 komada"
                  >
                    +10
                  </button>
                  <button
                    onClick={() => {
                      setSelectedItem(item);
                      setEditData(item);
                      setIsModalOpen(true);
                    }}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg text-blue-600 dark:text-blue-400"
                  >
                    <PencilIcon className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedItem(item);
                      setIsDeleteModalOpen(true);
                    }}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg text-red-600 dark:text-red-400"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Statistika */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-800 dark:text-white">Ukupna vrednost</h3>
            <ChartBarIcon className="w-6 h-6 text-blue-500" />
          </div>
          <p className="text-2xl font-bold mt-2 dark:text-white">
            {inventory.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2)} RSD
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-800 dark:text-white">Artikala na lageru</h3>
            <CubeIcon className="w-6 h-6 text-green-500" />
          </div>
          <p className="text-2xl font-bold mt-2 dark:text-white">
            {inventory.reduce((sum, item) => sum + item.quantity, 0)}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-800 dark:text-white">Kritične zalihe</h3>
            <ArrowPathIcon className="w-6 h-6 text-red-500" />
          </div>
          <p className="text-2xl font-bold mt-2 dark:text-white">
            {inventory.filter(i => i.quantity <= i.minQuantity).length}
          </p>
        </div>
      </div>

      {/* Modal za dodavanje/izmenu */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} className="max-w-2xl dark:bg-gray-800">
        <div className="p-6 space-y-6">
          <h3 className="text-2xl font-bold dark:text-white">
            {selectedItem ? 'Izmeni Artikal' : 'Dodaj Novi Artikal'}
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
              <label className="block mb-2 text-sm font-medium dark:text-gray-200">Kategorija*</label>
              <select
                value={editData.category || ""}
                onChange={(e) => setEditData({...editData, category: e.target.value})}
                className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              >
                <option value="">Izaberi kategoriju</option>
                <option value="Lekovi">Lekovi</option>
                <option value="Materijali">Materijali</option>
                <option value="Pribor">Pribor</option>
                <option value="Oprema">Oprema</option>
              </select>
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium dark:text-gray-200">Količina*</label>
              <input
                type="number"
                value={editData.quantity || ""}
                onChange={(e) => setEditData({...editData, quantity: Number(e.target.value)})}
                className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium dark:text-gray-200">Minimalna količina*</label>
              <input
                type="number"
                value={editData.minQuantity || ""}
                onChange={(e) => setEditData({...editData, minQuantity: Number(e.target.value)})}
                className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium dark:text-gray-200">Dobavljač*</label>
              <input
                value={editData.supplier || ""}
                onChange={(e) => setEditData({...editData, supplier: e.target.value})}
                className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium dark:text-gray-200">Cena (RSD)*</label>
              <input
                type="number"
                step="0.01"
                value={editData.price || ""}
                onChange={(e) => setEditData({...editData, price: Number(e.target.value)})}
                className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium dark:text-gray-200">Lokacija*</label>
              <input
                value={editData.location || ""}
                onChange={(e) => setEditData({...editData, location: e.target.value})}
                className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium dark:text-gray-200">Barkod</label>
              <input
                value={editData.barcode || ""}
                onChange={(e) => setEditData({...editData, barcode: e.target.value})}
                className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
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
              onClick={handleSaveItem}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
            >
              {selectedItem ? 'Sačuvaj Izmene' : 'Dodaj Artikal'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal za brisanje */}
      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} className="max-w-md dark:bg-gray-800">
        <div className="p-6 text-center">
          <TrashIcon className="w-16 h-16 mx-auto text-red-500 mb-4" />
          <h3 className="text-xl font-bold mb-2 dark:text-white">Obriši Artikal</h3>
          <p className="mb-4 text-gray-600 dark:text-gray-400">
            Da li ste sigurni da želite da trajno obrišete artikal {selectedItem?.name}?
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

export default Inventory;