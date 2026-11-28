import { useState, useEffect, useCallback, useRef } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { toast } from "sonner";
import api from "@/utils/axios";
import { useUser } from "@/utils/UserContext";
import { crearLog } from "@/utils/logs";
import CrearEventoDialog from "./components/CrearEventoDialog";
import EditarHoraFinDialog from "./components/EditarHoraFinDialog";
import UserInfoCard from "./components/UserInfoCard";

const nombreEventoValido = (nombre) =>
  /^[a-zA-ZÁÉÍÓÚáéíóúÑñÜü0-9\s-]+$/.test(nombre);

export default function AsistenciaEvento() {
  const { user } = useUser();
  const [rfidTag, setRfidTag] = useState("");
  const [userInfo, setUserInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [availableEvents, setAvailableEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState("");
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [newEvent, setNewEvent] = useState({
    nombre: "",
    horaIngreso: "07:00",
    horaSalida: "09:00",
  });
  const inputRef = useRef(null);
  const lastProcessedTag = useRef("");
  const [showEditHoraFin, setShowEditHoraFin] = useState(false);
  const [nuevaHoraFin, setNuevaHoraFin] = useState("");
  const [nombreError, setNombreError] = useState("");
  const [horaError, setHoraError] = useState("");

  useEffect(() => {
    if (newEvent.nombre && !nombreEventoValido(newEvent.nombre)) {
      setNombreError(
        "El nombre solo puede contener letras, números, espacios y guiones."
      );
    } else {
      setNombreError("");
    }

    if (newEvent.horaIngreso && newEvent.horaSalida) {
      if (newEvent.horaSalida <= newEvent.horaIngreso) {
        setHoraError("La hora de fin debe ser mayor a la hora de inicio.");
      } else {
        setHoraError("");
      }
    } else {
      setHoraError("");
    }
  }, [newEvent.nombre, newEvent.horaIngreso, newEvent.horaSalida]);

  const fetchEvents = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await api.get("/asistencias/eventos-disponibles");
      setAvailableEvents(response.data);
    } catch (error) {
      toast.error("Error al cargar eventos disponibles.", {
        description: error.message,
        richColors: true,
      });
      await crearLog(
        `ERROR: No se pudieron cargar los eventos disponibles: ${error.message}`,
        user.userId
      );
    } finally {
      setIsLoading(false);
    }
  }, [user.userId]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    if (inputRef.current && selectedEvent && !showCreateEvent) {
      inputRef.current.focus();
    }
  }, [selectedEvent, showCreateEvent]);

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!newEvent.nombre || !newEvent.horaIngreso || !newEvent.horaSalida) {
      toast.warning("Complete todos los campos para crear el evento.");
      return;
    }
    if (!nombreEventoValido(newEvent.nombre)) {
      setNombreError(
        "El nombre solo puede contener letras, números, espacios y guiones."
      );
      return;
    } else {
      setNombreError("");
    }
    try {
      setIsLoading(true);
      await api.post("/asistencias/crear-evento", {
        nombre: newEvent.nombre,
        horaIngreso: newEvent.horaIngreso,
        horaSalida: newEvent.horaSalida,
      });
      toast.success("Evento creado correctamente.", {
        richColors: true,
      });
      await crearLog(
        `INFO: Evento creado correctamente: ${newEvent.nombre}`,
        user.userId
      );
      setShowCreateEvent(false);
      setNewEvent({ nombre: "", horaIngreso: "07:00", horaSalida: "09:00" });
      await fetchEvents();
    } catch (error) {
      toast.error("Error al crear evento.", {
        description: error?.response?.data?.mensaje || error.message,
        richColors: true,
      });
      await crearLog(
        `ERROR: No se pudo crear el evento ${newEvent.nombre}: ${error.message}`,
        user.userId
      );
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserInfo = useCallback(
    async (tag) => {
      if (processing) return;
      setProcessing(true);
      setIsLoading(true);
      try {
        const response = await api.get(`/usuarios/tag/${tag}`);
        setUserInfo(response.data);

        setTimeout(() => {
          setUserInfo(null);
          setRfidTag("");
          if (inputRef.current) {
            inputRef.current.focus();
          }
          setProcessing(false);
          lastProcessedTag.current = "";
        }, 3000);
      } catch (error) {
        setUserInfo(null);
        toast.error("Usuario no encontrado para este Tag", {
          description:
            error?.response?.data?.mensaje ||
            "No se pudo conectar con el servidor.",
          richColors: true,
        });
        await crearLog(
          `ERROR: No se pudo obtener la información del usuario para el tag ${tag}: ${error.message}`,
          user.userId
        );
        setTimeout(() => {
          setRfidTag("");
          if (inputRef.current) {
            inputRef.current.focus();
          }
          setProcessing(false);
          lastProcessedTag.current = "";
        }, 3000);
      } finally {
        setIsLoading(false);
      }
    },
    [processing, user.userId]
  );

  const registerEventAttendance = useCallback(
    async (tag) => {
      if (!tag || !selectedEvent) {
        toast.warning("Seleccione un evento antes de registrar asistencia.", {
          richColors: true,
        });
        return;
      }

      setIsLoading(true);
      try {
        const response = await api.post(
          "/asistencias/registrar-asistencia-evento",
          { rfid: tag, eventoNombre: selectedEvent }
        );
        if (response.status === 200) {
          const { mensaje } = response.data;
          toast.success(mensaje, {
            richColors: true,
          });
          await crearLog(
            `INFO: Asistencia registrada para el evento ${selectedEvent} con tag ${tag}`,
            user.userId
          );
        }
      } catch (error) {
        if (error.response && error.response.status === 400) {
          toast.error(error.response.data.mensaje, {
            richColors: true,
          });
          await crearLog(
            `ERROR: No se pudo registrar asistencia en evento: ${error.response.data.mensaje}`,
            user.userId
          );
        } else {
          toast.error("Error al registrar asistencia en evento", {
            description: "No se pudo conectar con el servidor.",
            richColors: true,
          });
          await crearLog(
            `ERROR: No se pudo registrar asistencia en evento: ${error.message}`,
            user.userId
          );
        }
      } finally {
        setIsLoading(false);
      }
    },
    [selectedEvent, user.userId]
  );

  const handleTagChange = (e) => {
    const tag = e.target.value;
    setRfidTag(tag);
  };

  useEffect(() => {
    if (rfidTag.length < 50) {
      setRfidTag(rfidTag.substring(0, 50));
    }
  }, [rfidTag]);

  const handleEditarHoraFin = async (e) => {
    e.preventDefault();
    if (!selectedEvent || !nuevaHoraFin) return;
    try {
      setIsLoading(true);
      await api.put("/asistencias/evento/editar-hora-fin", {
        eventoNombre: selectedEvent,
        nuevaHoraFin,
      });
      toast.success("Hora de fin actualizada correctamente.", {
        richColors: true,
      });
      await crearLog(
        `INFO: Hora de fin actualizada para el evento ${selectedEvent}: ${nuevaHoraFin}`,
        user.userId
      );
      setShowEditHoraFin(false);
      setNuevaHoraFin("");
      await fetchEvents();
    } catch (error) {
      toast.error("Error al actualizar hora de fin.", {
        description: error?.response?.data?.mensaje || error.message,
        richColors: true,
      });
      await crearLog(
        `ERROR: No se pudo actualizar la hora de fin del evento ${selectedEvent}: ${error.message}`,
        user.userId
      );
    } finally {
      setIsLoading(false);
    }
  };

  const fetchHoraFinEvento = async (eventoNombre) => {
    try {
      const response = await api.post("/asistencias/evento/hora-fin", {
        eventoNombre: eventoNombre,
      });
      return response.data.horaFin || "";
    } catch (error) {
      toast.error("No se pudo obtener la hora de fin del evento.", {
        description: error?.response?.data?.mensaje || error.message,
        richColors: true,
      });
      await crearLog(
        `ERROR: No se pudo obtener la hora de fin del evento ${eventoNombre}: ${error.message}`,
        user.userId
      );
      setShowEditHoraFin(false);
      setNuevaHoraFin("");
      return "";
    }
  };

  return (
    <div className="w-full flex items-center justify-center px-1 sm:px-0 mt-20">
      <Card className="w-full max-w-sm sm:max-w-md md:max-w-lg mt-0">
        <CardHeader className="flex flex-col items-center">
          <CardTitle>Registro de Asistencia en Evento</CardTitle>
          <CardDescription>
            {selectedEvent
              ? "Escanee el tag RFID para registrar asistencia en el evento seleccionado."
              : "Seleccione o cree un evento para iniciar el registro."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <div className="w-full flex justify-center mb-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowCreateEvent(true)}
              className="text-xs sm:text-sm md:text-[13px]"
            >
              Crear nuevo evento
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={!selectedEvent}
              onClick={async () => {
                setShowEditHoraFin(true);
                const horaFin = await fetchHoraFinEvento(selectedEvent);
                setNuevaHoraFin(horaFin || "09:00");
              }}
              className="text-xs sm:text-sm md:text-[13px]"
            >
              Editar hora de fin
            </Button>
          </div>

          <Select
            value={selectedEvent}
            onValueChange={setSelectedEvent}
            disabled={showCreateEvent}
          >
            <SelectTrigger className="w-full text-sm sm:text-sm md:text-[13px]">
              <SelectValue placeholder="Seleccionar evento" />
            </SelectTrigger>
            <SelectContent>
              {availableEvents.length === 0 ? (
                <div className="px-4 py-2 text-muted-foreground text-sm sm:text-sm md:text-[13px]">
                  No hay eventos disponibles
                </div>
              ) : (
                availableEvents.map((event) => (
                  <SelectItem key={event} value={event}>
                    {event}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>

          <CrearEventoDialog
            showCreateEvent={showCreateEvent}
            setShowCreateEvent={setShowCreateEvent}
            newEvent={newEvent}
            setNewEvent={setNewEvent}
            nombreError={nombreError}
            horaError={horaError}
            isLoading={isLoading}
            handleCreateEvent={handleCreateEvent}
          />

          <EditarHoraFinDialog
            showEditHoraFin={showEditHoraFin}
            setShowEditHoraFin={setShowEditHoraFin}
            selectedEvent={selectedEvent}
            nuevaHoraFin={nuevaHoraFin}
            setNuevaHoraFin={setNuevaHoraFin}
            handleEditarHoraFin={handleEditarHoraFin}
            isLoading={isLoading}
          />

          <Input
            ref={inputRef}
            placeholder="Escanear Tag RFID"
            value={rfidTag}
            onChange={handleTagChange}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (
                  rfidTag.length > 0 &&
                  !processing &&
                  selectedEvent &&
                  !showCreateEvent
                ) {
                  fetchUserInfo(rfidTag);
                  registerEventAttendance(rfidTag);
                  setRfidTag("");
                }
              }
            }}
            disabled={!selectedEvent || showCreateEvent}
          />

          {isLoading && <p>Cargando...</p>}
          <UserInfoCard userInfo={userInfo} />
        </CardContent>
      </Card>
    </div>
  );
}
