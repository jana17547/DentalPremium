import React from "react";
import { AlertItem } from "./types";

const AlertsRow: React.FC<{ alerts: AlertItem[] }> = ({ alerts }) => (
  <div className="flex flex-wrap gap-3">
    {alerts.map((alert) => (
      <span
        key={alert.id}
        className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${alert.color} hover:scale-105 hover:shadow-sm flex items-center gap-2`}
      >
        <span>{alert.icon}</span>
        {alert.label}
      </span>
    ))}
  </div>
);

export default AlertsRow;
