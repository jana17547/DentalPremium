import React from "react";
import { format } from "date-fns";
import { sr } from "date-fns/locale";

interface TreatmentTimelineProps {
  treatments: any[];
}

const TreatmentTimeline: React.FC<TreatmentTimelineProps> = ({
  treatments,
}) => {
  return (
    <div className="space-y-4">
      {treatments.length === 0 ? (
        <div className="text-center py-6 text-gray-500 dark:text-gray-400">
          Nema zabeleženih tretmana
        </div>
      ) : (
        treatments.map((treatment) => (
          <div
            key={treatment.treatmentId}
            className="relative pl-6 pb-6 before:absolute before:left-[5px] before:top-2 before:h-full before:w-0.5 before:bg-blue-200 dark:before:bg-blue-900"
          >
            <div className="absolute left-0 top-0 w-3 h-3 bg-blue-500 rounded-full"></div>
            <div className="bg-white dark:bg-gray-700 p-4 rounded-lg shadow-sm border border-gray-100 dark:border-gray-600">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    {treatment.procedure}
                  </h3>
                  <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                    {format(new Date(treatment.treatmentDate), "dd.MM.yyyy", {
                      locale: sr,
                    })}
                  </p>
                </div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                  Doktor #{treatment.doctorId}
                </span>
              </div>

              {treatment.notes && (
                <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-600 rounded-md">
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    {treatment.notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default TreatmentTimeline;
