import Chart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import ChartTab from "../common/ChartTab";

export default function StatisticsChart() {
  const options: ApexOptions = {
    legend: {
      show: false, // Sakrij legendu
      position: "top",
      horizontalAlign: "left",
    },
    colors: ["#465FFF", "#9CB9FF"], // Definiši boje linija
    chart: {
      fontFamily: "Outfit, sans-serif",
      height: 310,
      type: "line", // Tip grafikona postavljen na 'line'
      toolbar: {
        show: false, // Sakrij alatnu traku grafikona
      },
    },
    stroke: {
      curve: "straight", // Stil linije (straight, smooth, ili step)
      width: [2, 2], // Širina linije za svaki set podataka
    },

    fill: {
      type: "gradient",
      gradient: {
        opacityFrom: 0.55,
        opacityTo: 0,
      },
    },
    markers: {
      size: 0, // Veličina markera na tačkama
      strokeColors: "#fff", // Boja ivice markera
      strokeWidth: 2,
      hover: {
        size: 6, // Veličina markera prilikom prelaska mišem
      },
    },
    grid: {
      xaxis: {
        lines: {
          show: false, // Sakrij linije na x-osi
        },
      },
      yaxis: {
        lines: {
          show: true, // Prikaži linije na y-osi
        },
      },
    },
    dataLabels: {
      enabled: false, // Onemogući prikaz podataka na tačkama
    },
    tooltip: {
      enabled: true, // Omogući tooltip
      x: {
        format: "dd MMM yyyy", // Format za tooltip na x-osi
      },
    },
    xaxis: {
      type: "category", // Kategorije na x-osi
      categories: [
        "Jan", "Feb", "Mar", "Apr", "Maj", "Jun", 
        "Jul", "Avg", "Sep", "Okt", "Nov", "Dec"
      ],
      axisBorder: {
        show: false, // Sakrij ivicu x-ose
      },
      axisTicks: {
        show: false, // Sakrij oznake na x-osi
      },
      tooltip: {
        enabled: false, // Onemogući tooltip na x-osi
      },
    },
    yaxis: {
      labels: {
        style: {
          fontSize: "12px", // Veličina fonta za y-osu
          colors: ["#6B7280"], // Boja oznaka
        },
      },
      title: {
        text: "", // Ukloni naslov y-ose
        style: {
          fontSize: "0px",
        },
      },
    },
  };

  const series = [
    {
      name: "Pregledi",
      data: [180, 190, 170, 160, 175, 165, 170, 205, 230, 210, 240, 235],
    },
    {
      name: "Prihod (RSD)",
      data: [4000, 3000, 5000, 4000, 5500, 4000, 7000, 10000, 11000, 12000, 15000, 14000],
    },
  ];

  return (
    <div className="rounded-2xl border border-gray-200 bg-white px-5 pb-5 pt-5 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6 sm:pt-6">
      {/* Zaglavlje */}
      <div className="flex flex-col gap-5 mb-6 sm:flex-row sm:justify-between">
        <div className="w-full">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Statistika
          </h3>
          <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
            Pregledi i prihod po mesecima
          </p>
        </div>
        <div className="flex items-start w-full gap-3 sm:justify-end">
          <ChartTab />
        </div>
      </div>

      {/* Grafikon */}
      <div className="max-w-full overflow-x-auto custom-scrollbar">
        <div className="min-w-[1000px] xl:min-w-full">
          <Chart options={options} series={series} type="area" height={310} />
        </div>
      </div>
    </div>
  );
}
