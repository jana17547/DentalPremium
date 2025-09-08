import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import Badge from "../ui/badge/Badge";

// Definiši TypeScript interfejs za redove u tabeli
interface Appointment {
  id: number; // Jedinstveni identifikator za svaki pregled
  patient: string; // Ime pacijenta
  service: string; // Vrsta usluge (npr. "Čišćenje", "Vađenje zuba")
  price: string; // Cena pregleda (kao string sa simbolom valute)
  status: "Završeno" | "Na čekanju" | "Otkazano"; // Status termina
  image: string; // URL ili putanja do slike pacijenta
}

// Definiši podatke za tabelu pomoću interfejsa
const tableData: Appointment[] = [
  {
    id: 1,
    patient: "Marko Marković",
    service: "Čišćenje zuba",
    price: "3,500 RSD",
    status: "Završeno",
    image: "/images/patient/patient-01.jpg", // Zameni sa pravim URL-om slike
  },
  {
    id: 2,
    patient: "Jelena Jovanović",
    service: "Vađenje zuba",
    price: "7,800 RSD",
    status: "Na čekanju",
    image: "/images/patient/patient-02.jpg", // Zameni sa pravim URL-om slike
  },
  {
    id: 3,
    patient: "Stefan Stefanović",
    service: "Plomba",
    price: "5,200 RSD",
    status: "Završeno",
    image: "/images/patient/patient-03.jpg", // Zameni sa pravim URL-om slike
  },
  {
    id: 4,
    patient: "Ana Anić",
    service: "Ortopan snimak",
    price: "4,500 RSD",
    status: "Otkazano",
    image: "/images/patient/patient-04.jpg", // Zameni sa pravim URL-om slike
  },
  {
    id: 5,
    patient: "Milan Milenković",
    service: "Beljenje zuba",
    price: "6,000 RSD",
    status: "Završeno",
    image: "/images/patient/patient-05.jpg", // Zameni sa pravim URL-om slike
  },
];

export default function RecentAppointments() {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-3 pt-4 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6">
      {/* Zaglavlje */}
      <div className="flex flex-col gap-2 mb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Nedavni Pregledi
          </h3>
        </div>

        <div className="flex items-center gap-3">
          <button className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-theme-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200">
            Filter
          </button>
          <button className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-theme-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200">
            Vidi sve
          </button>
        </div>
      </div>

      {/* Tabela */}
      <div className="max-w-full overflow-x-auto">
        <Table>
          {/* Zaglavlje tabele */}
          <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
            <TableRow>
              <TableCell
                isHeader
                className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
              >
                Pacijent
              </TableCell>
              <TableCell
                isHeader
                className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
              >
                Usluga
              </TableCell>
              <TableCell
                isHeader
                className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
              >
                Cena
              </TableCell>
              <TableCell
                isHeader
                className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
              >
                Status
              </TableCell>
            </TableRow>
          </TableHeader>

          {/* Tela tabele */}
          <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
            {tableData.map((appointment) => (
              <TableRow key={appointment.id} className="">
                <TableCell className="py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-[50px] w-[50px] overflow-hidden rounded-md">
                      <img
                        src={appointment.image}
                        className="h-[50px] w-[50px]"
                        alt={appointment.patient}
                      />
                    </div>
                    <div>
                      <p className="font-medium text-gray-800 text-theme-sm dark:text-white/90">
                        {appointment.patient}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                  {appointment.service}
                </TableCell>
                <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                  {appointment.price}
                </TableCell>
                <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                  <Badge
                    size="sm"
                    color={
                      appointment.status === "Završeno"
                        ? "success"
                        : appointment.status === "Na čekanju"
                        ? "warning"
                        : "error"
                    }
                  >
                    {appointment.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
