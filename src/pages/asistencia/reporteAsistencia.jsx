import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
import api from "@/utils/axios";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { useUser } from "@/utils/UserContext";
import { crearLog } from "@/utils/logs";
import SeleccionarUsuarios from "./components/SeleccionarUsuarios";
import UsuariosSeleccionados from "./components/UsuariosSeleccionados";
import RangoFechas from "./components/RangoFechas";
import ReportePreviewTable from "./components/ReportePreviewTable";

const ReporteAsistencia = () => {
  const { user } = useUser();
  const [dateRange, setDateRange] = useState();
  const [todosUsuarios, setTodosUsuarios] = useState([]);
  const [usuariosSeleccionados, setUsuariosSeleccionados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [open, setOpen] = useState(false);
  const [descargando, setDescargando] = useState(false);
  const [asistenciaPreview, setAsistenciaPreview] = useState([]);
  const [cargandoPreview, setCargandoPreview] = useState(false);

  const [windowSize, setWindowSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  });

  useEffect(() => {
    const handleResize = () =>
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isDesktop = windowSize.width >= 768;
  const availableHeight = isDesktop
    ? windowSize.height - 150
    : undefined;

  useEffect(() => {
    const fetchPreview = async () => {
      if (
        !dateRange?.from ||
        !dateRange?.to ||
        usuariosSeleccionados.length === 0
      ) {
        setAsistenciaPreview([]);
        return;
      }
      setCargandoPreview(true);
      try {
        const usuarioIds = usuariosSeleccionados.map((u) => u.id);
        const fechaInicio = dateRange.from.toISOString().split("T")[0];
        const fechaFin = dateRange.to.toISOString().split("T")[0];
        const response = await api.post("/reportes/preview", {
          usuarioIds,
          fechaInicio,
          fechaFin,
        });
        setAsistenciaPreview(response.data);
      } catch (error) {
        setAsistenciaPreview([]);
        toast.error("No se pudo cargar la asistencia previa.", {
          description:
            error.response?.data?.message ||
            "Error al cargar la vista previa de asistencia.",
          richColors: true,
        });
        await crearLog(
          `ERROR: No se pudo cargar la vista previa de asistencia: ${error.message}`,
          user.userId
        );
        console.error("Error al cargar la asistencia previa:", error);
      } finally {
        setCargandoPreview(false);
      }
    };
    fetchPreview();
  }, [dateRange, usuariosSeleccionados, user.userId]);

  useEffect(() => {
    const cargarUsuarios = async () => {
      try {
        setCargando(true);
        const response = await api.get("/usuarios");
        const usuariosActivos = response.data.filter(
          (item) => item.status === 1
        );
        setTodosUsuarios(usuariosActivos);
        setCargando(false);
      } catch (error) {
        console.error("Error al cargar usuarios:", error);
        toast.warning("Error", {
          description:
            "No se pudieron cargar los usuarios. Recargue la página.",
          richColors: true,
        });
        await crearLog(
          `ERROR: No se pudieron cargar los usuarios: ${error.message}`,
          user.userId
        );
        setTodosUsuarios([]);
        setCargando(false);
      }
    };

    cargarUsuarios();
  }, [user.userId]);

  const usuariosDisponibles = todosUsuarios.filter(
    (usuario) =>
      !usuariosSeleccionados.some(
        (seleccionado) => seleccionado.id === usuario.id
      )
  );

  const agregarUsuario = (usuario) => {
    setUsuariosSeleccionados([...usuariosSeleccionados, usuario]);
    setOpen(false);
  };

  const eliminarUsuario = (id) => {
    setUsuariosSeleccionados(
      usuariosSeleccionados.filter((usuario) => usuario.id !== id)
    );
  };

  const verificarDatosReporte = async () => {
    if (
      !dateRange?.from ||
      !dateRange?.to ||
      usuariosSeleccionados.length === 0
    ) {
      toast.warning("Debes seleccionar usuarios y un rango de fechas.");
      return false;
    }
    try {
      const usuarioIds = usuariosSeleccionados.map((u) => u.id);
      const fechaInicio = dateRange.from.toISOString().split("T")[0];
      const fechaFin = dateRange.to.toISOString().split("T")[0];

      const response = await api.post("/reportes/asistencia/has-data", {
        usuarioIds,
        fechaInicio,
        fechaFin,
      });
      return response.data === true;
    } catch (error) {
      toast.error("Error al verificar datos del reporte.", {
        description:
          error.response?.data?.message ||
          "No se pudo verificar la disponibilidad de datos.",
        richColors: true,
      });
      await crearLog(
        `ERROR: No se pudo verificar datos del reporte: ${error.message}`,
        user.userId
      );
      return false;
    }
  };

  const descargarReporte = async (reportFormat) => {
    if (!dateRange?.from || !dateRange?.to) {
      toast.warning("Error", {
        description: "Debes seleccionar un rango de fechas completo.",
        richColors: true,
      });
      return;
    }

    if (usuariosSeleccionados.length === 0) {
      toast.warning("Error", {
        description: "Debes seleccionar al menos un usuario para el reporte.",
        richColors: true,
      });
      return;
    }

    const hayDatos = await verificarDatosReporte();
    if (!hayDatos) {
      toast.warning(
        "No hay datos para el reporte en ese rango y usuarios seleccionados",
        {
          richColors: true,
        }
      );
      return;
    }

    setDescargando(true);
    const toastId = toast.loading("Generando reporte", {
      description: `Por favor espera...`,
      richColors: true,
    });

    try {
      const usuarioIds = usuariosSeleccionados.map((u) => u.id);
      const fechaInicio = dateRange.from.toISOString().split("T")[0];
      const fechaFin = dateRange.to.toISOString().split("T")[0];

      const response = await api.post(
        "/asistencias/reporte",
        {
          usuarioIds,
          fechaInicio,
          fechaFin,
          reportFormat,
        },
        {
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;

      const filename = `reporte_asistencia_${fechaInicio}_a_${fechaFin}.${reportFormat}`;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success("Reporte generado", {
        description: `El reporte se ha descargado como ${filename}.`,
        richColors: true,
        id: toastId,
      });
      await crearLog(
        `INFO: Reporte de asistencia generado para usuarios ${usuarioIds.join(
          ", "
        )} desde ${fechaInicio} hasta ${fechaFin}`,
        user.userId
      );
    } catch (error) {
      console.error("Error al descargar el reporte:", error);
      await crearLog(
        `ERROR: No se pudo descargar el reporte: ${error.message}`,
        user.userId
      );
      let errorMessage = "Ocurrió un error desconocido al generar el reporte.";
      if (error.response && error.response.data) {
        const reader = new FileReader();
        reader.onload = function () {
          try {
            const errorText = reader.result;
            errorMessage = errorText;
            try {
              const errorJson = JSON.parse(errorText);
              if (errorJson.message) {
                errorMessage = errorJson.message;
              } else if (errorJson.error) {
                errorMessage = errorJson.error;
              }
            } catch {
              // No es JSON
            }
          } catch (e) {
            console.error("Error al leer el blob de error:", e);
          } finally {
            toast.error("Error al generar reporte", {
              description: errorMessage,
              richColors: true,
              id: toastId,
            });
            crearLog(
              `ERROR: No se pudo generar el reporte: ${errorMessage}`,
              user.userId
            );
          }
        };
        reader.readAsText(error.response.data);
      } else {
        toast.error("Error al generar reporte", {
          description:
            "No se pudo conectar con el servidor o hubo un problema de red.",
          richColors: true,
          id: toastId,
        });
        crearLog(
          `ERROR: No se pudo generar el reporte o hubo un problema de red: ${error.message}`,
          user.userId
        );
      }
    } finally {
      setDescargando(false);
    }
  };

  const asistenciaPorUsuario = asistenciaPreview.reduce((acc, registro) => {
    const key = registro.cedulaUsuario || registro.nombreCompletoUsuario;
    if (!acc[key]) {
      acc[key] = {
        registros: [],
        totalHorasLaboradas: 0,
        totalHorasExtras: 0,
      };
    }
    acc[key].registros.push(registro);

    const toMinutes = (time) => {
      if (
        typeof time !== "string" ||
        time.includes("Aún no completa asistencia para cálculo")
      ) {
        return 0;
      }
      const [hours, minutes] = time.split(":").map(Number);
      return hours * 60 + minutes;
    };

    const horasLaboradasMinutes = toMinutes(registro.horasLaboradasDisplay);
    const horasExtrasMinutes = toMinutes(registro.horasExtrasDisplay);

    acc[key].totalHorasLaboradas += horasLaboradasMinutes;
    acc[key].totalHorasExtras += horasExtrasMinutes;

    return acc;
  }, {});

  const formatMinutesToTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    const formattedHours = String(hours).padStart(2, "0");
    const formattedMinutes = String(remainingMinutes).padStart(2, "0");
    return `${formattedHours}:${formattedMinutes}`;
  };

  const getBadgeColor = (text) => {
    if (text === "Pendiente") {
      return "bg-yellow-100 text-yellow-800";
    } else if (text === "Completo") {
      return "bg-green-100 text-green-800";
    } else {
      return "bg-gray-100 text-gray-800";
    }
  };

  const getAlmuerzoBadgeColor = (time) => {
    return time === "Pendiente"
      ? getBadgeColor("Pendiente")
      : getBadgeColor("");
  };

  return (
    <div className="px-6 py-10 space-y-10 mx-auto">
      <div
        className="
          grid
          grid-cols-1
          grid-rows-1
          gap-4
          sm:grid-cols-1
          sm:grid-rows-1
          md:grid-cols-1
        "
        style={
          isDesktop ? { maxHeight: availableHeight, overflowY: "auto" } : {}
        }
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-base sm:text-xl">
              Configuración del Reporte
            </CardTitle>
          </CardHeader>

          <CardContent
            style={
              isDesktop ? { maxHeight: availableHeight, overflowY: "auto" } : {}
            }
          >
            <div
              className="grid
              grid-cols-1
              sm:grid-cols-2
              lg:grid-cols-3
              gap-4 sm:gap-6"
            >
              <SeleccionarUsuarios
                open={open}
                setOpen={setOpen}
                cargando={cargando}
                usuariosDisponibles={usuariosDisponibles}
                agregarUsuario={agregarUsuario}
              />

              <UsuariosSeleccionados
                usuariosSeleccionados={usuariosSeleccionados}
                eliminarUsuario={eliminarUsuario}
              />

              <RangoFechas
                dateRange={dateRange}
                setDateRange={setDateRange}
              />
            </div>

            <ReportePreviewTable
              cargandoPreview={cargandoPreview}
              asistenciaPreview={asistenciaPreview}
              asistenciaPorUsuario={asistenciaPorUsuario}
              formatMinutesToTime={formatMinutesToTime}
              getBadgeColor={getBadgeColor}
              getAlmuerzoBadgeColor={getAlmuerzoBadgeColor}
            />
          </CardContent>

          <CardFooter className="flex justify-center border-t pt-4 sm:pt-6 gap-4">
            <Button
              variant={"blue"}
              onClick={() => descargarReporte("pdf")}
              disabled={
                descargando ||
                !dateRange?.to ||
                usuariosSeleccionados.length === 0
              }
              size="lg"
              className="w-full max-w-xs text-xs md:text-[13px] sm:text-sm"
            >
              <FileText className="mr-2 h-5 w-5" />
              {descargando ? "Generando PDF..." : "Descargar Reporte PDF"}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default ReporteAsistencia;
