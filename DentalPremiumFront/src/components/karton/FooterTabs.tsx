import React, { useState } from "react";

interface Appointment {
  id: number;
  type: string;
  date: string;
  notes: string;
}

interface Intervention {
  id: number;
  procedure: string;
  date: string;
  teeth: number[];
  notes: string;
}

interface Activity {
  id: number;
  type: string;
  date: string;
  description: string;
}

interface FooterTabsProps {
  appointments: Appointment[];
  interventions: Intervention[];
  activities: Activity[];
}

const AppointmentsTab: React.FC<{ appointments: Appointment[] }> = ({
  appointments,
}) => (
  <div className="space-y-4">
    {appointments.length > 0 ? (
      appointments.map((appointment) => (
        <div
          key={appointment.id}
          className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
        >
          <div className="flex justify-between">
            <h4 className="font-medium">{appointment.type}</h4>
            <span className="text-sm text-gray-500">{appointment.date}</span>
          </div>
          <p className="text-sm text-gray-600 mt-1">{appointment.notes}</p>
        </div>
      ))
    ) : (
      <p className="text-gray-500 text-center py-4">Nema zakazanih termina</p>
    )}
  </div>
);

const InterventionsTab: React.FC<{ interventions: Intervention[] }> = ({
  interventions,
}) => (
  <div className="space-y-4">
    {interventions.length > 0 ? (
      interventions.map((intervention) => (
        <div
          key={intervention.id}
          className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
        >
          <div className="flex justify-between">
            <h4 className="font-medium">{intervention.procedure}</h4>
            <span className="text-sm text-gray-500">{intervention.date}</span>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Zubi: {intervention.teeth.join(", ")}
          </p>
          <p className="text-sm text-gray-600">{intervention.notes}</p>
        </div>
      ))
    ) : (
      <p className="text-gray-500 text-center py-4">
        Nema evidentiranih intervencija
      </p>
    )}
  </div>
);

const ActivitiesTab: React.FC<{ activities: Activity[] }> = ({
  activities,
}) => (
  <div className="space-y-4">
    {activities.length > 0 ? (
      activities.map((activity) => (
        <div
          key={activity.id}
          className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
        >
          <div className="flex justify-between">
            <h4 className="font-medium">{activity.type}</h4>
            <span className="text-sm text-gray-500">{activity.date}</span>
          </div>
          <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
        </div>
      ))
    ) : (
      <p className="text-gray-500 text-center py-4">Nema aktivnosti</p>
    )}
  </div>
);

const FooterTabs: React.FC<FooterTabsProps> = ({
  appointments,
  interventions,
  activities,
}) => {
  const [activeTab, setActiveTab] = useState<
    "termini" | "intervencije" | "aktivnosti"
  >("termini");

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="flex border-b border-gray-100">
        {[
          { id: "termini", label: "Termini" },
          { id: "intervencije", label: "Intervencije" },
          { id: "aktivnosti", label: "Aktivnosti" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() =>
              setActiveTab(tab.id as "termini" | "intervencije" | "aktivnosti")
            }
            className={`px-8 py-4 font-medium transition-colors ${
              activeTab === tab.id
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:bg-gray-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="p-6 bg-gray-50">
        {activeTab === "termini" && (
          <AppointmentsTab appointments={appointments} />
        )}
        {activeTab === "intervencije" && (
          <InterventionsTab interventions={interventions} />
        )}
        {activeTab === "aktivnosti" && (
          <ActivitiesTab activities={activities} />
        )}
      </div>
    </div>
  );
};

export default FooterTabs;
