// src/pages/Appointments.tsx
import React, { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
// Uvezi tipove iz @fullcalendar/core (umesto iz @fullcalendar/interaction)
import type {
  DateSelectArg,
  EventClickArg,
  EventContentArg,
} from "@fullcalendar/core";
import { Modal } from "../components/ui/modal";
import { useModal } from "../hooks/useModal";
import PageMeta from "../components/common/PageMeta";
import { FiClock, FiTrash2, FiPlus, FiX } from "react-icons/fi";

// Uvezi modele – ovde koristimo samo ono što nam treba
import {
  AppointmentDto,
  AppointmentCreateRequest,
  PatientDto,
} from "../models/AppointmentDto";

// Uvezi API funkcije iz servis fajla
import {
  getAppointments,
  createAppointment,
  deleteAppointment,
  getPatients,
} from "../api/appointmentsService";

// Status opcije za prikaz u kalendaru i u formi
const statusOptions = [
  {
    value: "Scheduled",
    label: "Zakazan",
    color: "#3b82f6",
    bgColor: "bg-blue-100",
  },
  {
    value: "Completed",
    label: "Završen",
    color: "#10b981",
    bgColor: "bg-green-100",
  },
  {
    value: "Cancelled",
    label: "Otkazan",
    color: "#ef4444",
    bgColor: "bg-red-100",
  },
];

// Tip za kalendarski događaj
interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  extendedProps: AppointmentDto;
  backgroundColor?: string;
}

const AppointmentsPage: React.FC = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [patients, setPatients] = useState<PatientDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { isOpen, openModal, closeModal } = useModal();
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(
    null
  );

  // Form state za unos podataka o terminu
  const [formData, setFormData] = useState({
    patientId: "",
    date: "",
    time: "",
    duration: "60",
    notes: "",
    status: "Scheduled",
    newPatientFirstName: "",
    newPatientLastName: "",
    newPatientPhone: "",
    newPatientJMBG: "",
    newPatientDateOfBirth: "",
    newPatientEmail: "",
    newPatientAddress: "",
    newPatientAllergies: "",
    newPatientMedicalConditions: "",
    newPatientGeneralNotes: "",
  });
  const [isNewPatient, setIsNewPatient] = useState(false);
  const [viewType, setViewType] = useState<
    "dayGridMonth" | "timeGridWeek" | "timeGridDay"
  >(window.innerWidth < 768 ? "timeGridDay" : "timeGridWeek");

  // Promena prikaza kalendara pri promjeni širine prozora
  useEffect(() => {
    const handleResize = () => {
      setViewType(window.innerWidth < 768 ? "timeGridDay" : "timeGridWeek");
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Učitavanje termina i pacijenata sa backend-a
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [appointmentsData, patientsData] = await Promise.all([
          getAppointments(), // Vraća AppointmentDto[]
          getPatients(), // Vraća PatientDto[]
        ]);
        const mappedEvents: CalendarEvent[] = appointmentsData.map(
          (appointment: AppointmentDto) => {
            const patient = patientsData.find(
              (p: PatientDto) => p.patientId === appointment.patientId
            );
            const status = statusOptions.find(
              (o) => o.value === appointment.status
            );
            const start = new Date(
              new Date(appointment.appointmentDate).toDateString() +
                " " +
                appointment.appointmentTime
            );
            const end = new Date(
              start.getTime() + appointment.duration * 60000
            ).toISOString();
            return {
              id: appointment.appointmentId.toString(),
              title: patient
                ? `${patient.firstName} ${patient.lastName}`
                : "Nepoznat pacijent",
              start: start.toISOString(),
              end: end,
              extendedProps: appointment,
              backgroundColor: status?.color,
            };
          }
        );
        setEvents(mappedEvents);
        setPatients(patientsData);
        setIsLoading(false);
      } catch (error) {
        console.error("Greška pri učitavanju podataka:", error);
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const resetForm = () => {
    setFormData({
      patientId: "",
      date: "",
      time: "",
      duration: "60",
      notes: "",
      status: "Scheduled",
      newPatientFirstName: "",
      newPatientLastName: "",
      newPatientPhone: "",
      newPatientJMBG: "",
      newPatientDateOfBirth: "",
      newPatientEmail: "",
      newPatientAddress: "",
      newPatientAllergies: "",
      newPatientMedicalConditions: "",
      newPatientGeneralNotes: "",
    });
    setIsNewPatient(false);
    setSelectedEvent(null);
  };

  const handleDateSelect = (selectInfo: DateSelectArg) => {
    const start = selectInfo.start;
    const formattedTime = start.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    setFormData({
      ...formData,
      date: start.toISOString().split("T")[0],
      time: formattedTime,
    });
    setSelectedEvent(null);
    openModal();
  };

  const handleEventClick = (clickInfo: EventClickArg) => {
    const event = clickInfo.event;
    const props = event.extendedProps as AppointmentDto;

    // Ekstraktuj trajanje i konvertuj u string (npr. "90")
    const extractedDuration = props.duration.toString();
    console.log("Extracted duration from appointment:", extractedDuration);

    // Postavi formData sa vrednostima iz selektovanog termina
    setFormData({
      patientId: props.patientId.toString(),
      date: new Date(props.appointmentDate).toISOString().split("T")[0],
      // Ako appointmentTime ima format "HH:mm:ss", uzmi samo prvih 5 karaktera ("HH:mm")
      time: props.appointmentTime.slice(0, 5),
      duration: extractedDuration, // Očekivana vrednost: "30", "60", "90" ili "120"
      notes: props.notes,
      status: props.status,
      newPatientFirstName: "",
      newPatientLastName: "",
      newPatientPhone: "",
      newPatientJMBG: "",
      newPatientDateOfBirth: "",
      newPatientEmail: "",
      newPatientAddress: "",
      newPatientAllergies: "",
      newPatientMedicalConditions: "",
      newPatientGeneralNotes: "",
    });

    // Nakon postavljanja, loguj novu formData (možda pomoću useEffect ili direktno u callbacku)
    console.log("Updated formData (duration):", extractedDuration);

    setSelectedEvent({
      id: event.id,
      title: event.title,
      start: event.startStr,
      end: event.endStr,
      extendedProps: props,
      backgroundColor: undefined,
    });

    openModal();
  };

  const renderEventContent = (eventInfo: EventContentArg) => {
    const status = statusOptions.find(
      (o) => o.value === eventInfo.event.extendedProps.status
    );
    return (
      <div
        className={`p-1.5 mx-0.5 my-0.5 rounded-lg text-sm shadow-sm border-l-4 ${status?.bgColor}`}
        style={{
          borderColor: status?.color,
          backgroundColor: "rgba(255, 255, 255, 0.9)",
        }}
      >
        <div className="font-medium truncate text-gray-800 dark:text-gray-100">
          {eventInfo.event.title}
        </div>
        <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
          <FiClock className="inline-block" size={12} />
          {eventInfo.timeText}
        </div>
      </div>
    );
  };

  // Definiši funkciju handleDelete koja poziva API funkciju za brisanje termina
  const handleDelete = async () => {
    try {
      if (!selectedEvent) return;
      await deleteAppointment(Number(selectedEvent.id));
      setEvents((prevEvents) =>
        prevEvents.filter((event) => event.id !== selectedEvent.id)
      );
      closeModal();
      resetForm();
    } catch (error) {
      console.error("Greška pri brisanju termina:", error);
    }
  };

  const handleSubmit = async () => {
    try {
      if (!formData.date || !formData.time) {
        alert("Molimo, unesite datum i vreme termina.");
        return;
      }
      if (
        !isNewPatient &&
        (!formData.patientId || Number(formData.patientId) <= 0)
      ) {
        alert("Molimo, izaberite postojećeg pacijenta.");
        return;
      }
      const appointmentDateTime = new Date(
        `${formData.date}T${formData.time}:00`
      );
      if (isNaN(appointmentDateTime.getTime())) {
        alert("Neispravan unos za datum ili vreme.");
        return;
      }
      const requestData: AppointmentCreateRequest = {
        appointmentDto: {
          appointmentId: 0,
          patientId: isNewPatient ? 0 : Number(formData.patientId),
          doctorId: 2, // Koristi validan doktor ID koji postoji u bazi
          appointmentDate: appointmentDateTime.toISOString(),
          appointmentTime: formData.time,
          duration: Number(formData.duration),
          notes: formData.notes,
          status: formData.status,
        },
        newPatientDto: isNewPatient
          ? {
              cardNumber: "",
              firstName: formData.newPatientFirstName,
              lastName: formData.newPatientLastName,
              jmbg: formData.newPatientJMBG,
              dateOfBirth:
                formData.newPatientDateOfBirth || new Date().toISOString(),
              email: formData.newPatientEmail,
              phone: formData.newPatientPhone,
              address: formData.newPatientAddress,
              allergies: formData.newPatientAllergies,
              medicalConditions: formData.newPatientMedicalConditions,
              generalNotes: formData.newPatientGeneralNotes,
            }
          : null,
      };
      console.log("Slanje podataka na backend:", requestData);
      const result = await createAppointment(requestData);
      console.log("Termin kreiran:", result);
      closeModal();
      resetForm();

      // Osveži listu termina nakon kreiranja
      const updatedAppointments = await getAppointments();
      const updatedEvents: CalendarEvent[] = updatedAppointments.map(
        (appointment: AppointmentDto) => {
          const patient = patients.find(
            (p: PatientDto) => p.patientId === appointment.patientId
          );
          const status = statusOptions.find(
            (o) => o.value === appointment.status
          );
          const datePart = appointment.appointmentDate.split("T")[0];
          let timeStr = appointment.appointmentTime;
          if ((timeStr.match(/:/g) || []).length === 1) {
            timeStr = `${timeStr}:00`;
          }
          const combinedStart = new Date(`${datePart}T${timeStr}`);
          const end = new Date(
            combinedStart.getTime() + appointment.duration * 60000
          ).toISOString();
          return {
            id: appointment.appointmentId.toString(),
            title: patient
              ? `${patient.firstName} ${patient.lastName}`
              : "Nepoznat pacijent",
            start: combinedStart.toISOString(),
            end: end,
            extendedProps: appointment,
            backgroundColor: status?.color,
          };
        }
      );
      setEvents(updatedEvents);
    } catch (error) {
      console.error("Greška pri slanju zahteva:", error);
    }
  };

  return (
    <>
      <PageMeta title="Termini" description="Upravljanje terminima" />
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Kalendar termina
          </h1>
          <button
            onClick={() => {
              resetForm();
              openModal();
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all duration-200 text-sm font-semibold shadow-lg w-full sm:w-auto hover:shadow-blue-500/30 active:scale-95"
          >
            <FiPlus className="w-5 h-5" />
            <span className="hidden sm:inline">Novi termin</span>
            <span className="sm:hidden">Novi</span>
          </button>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-2 sm:p-4">
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500" />
            </div>
          ) : (
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView={viewType}
              headerToolbar={{
                left: "prev,next today",
                center: "title",
                right: "dayGridMonth,timeGridWeek,timeGridDay",
              }}
              events={events}
              selectable={true}
              selectMirror={true}
              select={handleDateSelect}
              eventClick={handleEventClick}
              eventContent={renderEventContent}
              slotMinTime="07:00:00"
              slotMaxTime="21:00:00"
              slotDuration="00:15:00"
              allDaySlot={false}
              height="auto"
              nowIndicator={true}
              locale="sr"
              buttonText={{
                today: "Danas",
                month: "Mesec",
                week: "Nedelja",
                day: "Dan",
              }}
              dayHeaderFormat={{ weekday: "short", day: "numeric" }}
              eventTimeFormat={{
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              }}
            />
          )}
        </div>

        <Modal
          isOpen={isOpen}
          onClose={() => {
            closeModal();
            resetForm();
          }}
          className="w-full h-full sm:h-auto sm:max-w-md rounded-none sm:rounded-2xl overflow-hidden shadow-2xl"
        >
          <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 h-full flex flex-col max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                {selectedEvent ? "Uredi termin" : "Novi termin"}
              </h3>
              <button
                onClick={() => {
                  closeModal();
                  resetForm();
                }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                <FiX className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-5">
              <div className="bg-gray-50 dark:bg-gray-700/30 p-4 rounded-xl">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isNewPatient}
                    onChange={(e) => setIsNewPatient(e.target.checked)}
                    className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Novi pacijent
                  </label>
                </div>
              </div>
              {isNewPatient ? (
                <div className="space-y-4 max-h-[50vh] overflow-y-auto">
                  {/* Polja za unos podataka novog pacijenta */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Ime pacijenta
                    </label>
                    <input
                      value={formData.newPatientFirstName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          newPatientFirstName: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 dark:text-gray-100 placeholder-gray-400"
                      placeholder="Unesite ime"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Prezime pacijenta
                    </label>
                    <input
                      value={formData.newPatientLastName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          newPatientLastName: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 dark:text-gray-100 placeholder-gray-400"
                      placeholder="Unesite prezime"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Telefon
                    </label>
                    <input
                      type="tel"
                      value={formData.newPatientPhone}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          newPatientPhone: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 dark:text-gray-100 placeholder-gray-400"
                      placeholder="Unesite telefon"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      JMBG
                    </label>
                    <input
                      value={formData.newPatientJMBG}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          newPatientJMBG: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 dark:text-gray-100 placeholder-gray-400"
                      placeholder="Unesite JMBG"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Datum rođenja
                    </label>
                    <input
                      type="date"
                      value={formData.newPatientDateOfBirth}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          newPatientDateOfBirth: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={formData.newPatientEmail}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          newPatientEmail: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 dark:text-gray-100"
                      placeholder="Unesite email"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Adresa
                    </label>
                    <input
                      value={formData.newPatientAddress}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          newPatientAddress: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 dark:text-gray-100"
                      placeholder="Unesite adresu"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Alergije
                    </label>
                    <input
                      value={formData.newPatientAllergies}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          newPatientAllergies: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 dark:text-gray-100"
                      placeholder="Unesite alergije"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Medicinski uslovi
                    </label>
                    <input
                      value={formData.newPatientMedicalConditions}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          newPatientMedicalConditions: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 dark:text-gray-100"
                      placeholder="Unesite medicinske uslove"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Napomene
                    </label>
                    <textarea
                      value={formData.newPatientGeneralNotes}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          newPatientGeneralNotes: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 dark:text-gray-100"
                      rows={3}
                      placeholder="Unesite napomene"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Izaberite pacijenta
                  </label>
                  <select
                    value={formData.patientId}
                    onChange={(e) =>
                      setFormData({ ...formData, patientId: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 dark:text-gray-100"
                  >
                    <option value="">Izaberite pacijenta...</option>
                    {patients.map((patient: PatientDto) => (
                      <option key={patient.patientId} value={patient.patientId}>
                        {patient.firstName} {patient.lastName}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Datum
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Vreme
                  </label>
                  <input
                    type="time"
                    value={formData.time}
                    onChange={(e) =>
                      setFormData({ ...formData, time: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Trajanje
                  </label>
                  <select
                    value={formData.duration}
                    onChange={(e) =>
                      setFormData({ ...formData, duration: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 dark:text-gray-100"
                  >
                    <option value="30">30 minuta</option>
                    <option value="60">1 sat</option>
                    <option value="90">1.5 sata</option>
                    <option value="120">2 sata</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Status
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {statusOptions.map((option) => (
                      <label
                        key={option.value}
                        className={`flex items-center justify-center p-2 rounded-lg cursor-pointer transition-colors ${
                          formData.status === option.value
                            ? option.bgColor + " border-2 border-current"
                            : "border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                        }`}
                      >
                        <input
                          type="radio"
                          value={option.value}
                          checked={formData.status === option.value}
                          onChange={(e) =>
                            setFormData({ ...formData, status: e.target.value })
                          }
                          className="hidden"
                        />
                        <span
                          className="text-sm font-medium"
                          style={{
                            color:
                              formData.status === option.value
                                ? option.color
                                : "inherit",
                          }}
                        >
                          {option.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Napomene
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 dark:text-gray-100"
                  rows={3}
                  placeholder="Dodajte napomene..."
                />
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex flex-col-reverse sm:flex-row gap-3">
                {selectedEvent && (
                  <button
                    onClick={handleDelete}
                    className="flex-1 sm:flex-none px-6 py-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors duration-200 text-sm font-semibold"
                  >
                    <FiTrash2 className="inline-block mr-2" />
                    Obriši termin
                  </button>
                )}
                <button
                  onClick={() => {
                    closeModal();
                    resetForm();
                  }}
                  className="flex-1 px-6 py-3 text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 rounded-xl transition-colors duration-200 text-sm font-semibold"
                >
                  Otkaži
                </button>
                <button
                  onClick={handleSubmit}
                  className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all duration-200 text-sm font-semibold shadow-sm hover:shadow-blue-500/30 active:scale-95"
                >
                  {selectedEvent ? "Sačuvaj promene" : "Kreiraj termin"}
                </button>
              </div>
            </div>
          </div>
        </Modal>
      </div>
    </>
  );
};

export default AppointmentsPage;
