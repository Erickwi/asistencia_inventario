import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function ReportePreviewTable({
  cargandoPreview,
  asistenciaPreview,
  asistenciaPorUsuario,
  formatMinutesToTime,
  getBadgeColor,
  getAlmuerzoBadgeColor,
}) {
  return (
    <div className="mt-8 sm:mt-8">
      <h3 className="font-semibold mb-2 text-sm sm:text-sm">
        Vista previa de asistencia
      </h3>
      {cargandoPreview ? (
        <div className="text-xs md:text-[13px] sm:text-sm">
          Cargando asistencia...
        </div>
      ) : asistenciaPreview.length === 0 ? (
        <div className="text-muted-foreground text-xs md:text-[13px] sm:text-sm">
          No hay registros para mostrar.
        </div>
      ) : (
        Object.entries(asistenciaPorUsuario).map(([key, data]) => (
          <div key={key} className="mb-8 sm:mb-8">
            <div className="font-bold mb-2 text-xs md:text-[13px] sm:text-sm">
              {data.registros[0].nombreCompletoUsuario} -{" "}
              {data.registros[0].departamentoUsuario}
            </div>
            <div
              className="overflow-x-auto rounded-md border bg-background"
              style={{
                maxWidth: "100%",
                width: "100%",
              }}
            >
              <Table className="min-w-[700px] text-xs md:text-[13px] sm:text-sm">
                <TableCaption>Resumen de Asistencia por Usuario</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead className="px-2 py-1 truncate">Fecha</TableHead>
                    <TableHead className="px-2 py-1 truncate">Entrada</TableHead>
                    <TableHead className="px-2 py-1 truncate">Salida</TableHead>
                    <TableHead className="px-2 py-1 truncate">
                      Inicio almuerzo
                    </TableHead>
                    <TableHead className="px-2 py-1 truncate">
                      Fin Almuerzo
                    </TableHead>
                    <TableHead className="px-2 py-1 truncate">Evento</TableHead>
                    <TableHead className="px-2 py-1 truncate">
                      Observación
                    </TableHead>
                    <TableHead className="px-2 py-1 truncate">Estado</TableHead>
                    <TableHead className="px-2 py-1 truncate">
                      Horas Trabajadas
                    </TableHead>
                    <TableHead className="px-2 py-1 truncate">
                      Horas Extra
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.registros.map((a, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="px-2 py-1 truncate">
                        {a.fechaAsistenciaFormatted}
                      </TableCell>
                      <TableCell className="px-2 py-1 truncate">
                        {a.horaEntradaFormatted}
                      </TableCell>
                      <TableCell className="px-2 py-1 truncate">
                        {a.horaSalidaFormatted}
                      </TableCell>
                      <TableCell className="px-2 py-1 truncate">
                        {a.eventoNombre !== "Asistencia Normal" ? (
                          "----"
                        ) : (
                          <Badge
                            className={getAlmuerzoBadgeColor(
                              a.horaInicioAlmuerzoFormatted || "Pendiente"
                            )}
                          >
                            {a.horaInicioAlmuerzoFormatted || "Pendiente"}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="px-2 py-1 truncate">
                        {a.eventoNombre !== "Asistencia Normal" ? (
                          "----"
                        ) : (
                          <Badge
                            className={getAlmuerzoBadgeColor(
                              a.horaFinAlmuerzoFormatted || "Pendiente"
                            )}
                          >
                            {a.horaFinAlmuerzoFormatted || "Pendiente"}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="px-2 py-1 truncate">
                        {a.eventoNombre}
                      </TableCell>
                      <TableCell className="px-2 py-1 truncate">
                        {a.observacionDisplay}
                      </TableCell>
                      <TableCell className="px-2 py-1 truncate">
                        <Badge className={getBadgeColor(a.statusAsistencia)}>
                          {a.statusAsistencia}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-2 py-1 truncate">
                        {a.horasLaboradasDisplay}
                      </TableCell>
                      <TableCell className="px-2 py-1 truncate">
                        {a.eventoNombre !== "Asistencia Normal"
                          ? "----"
                          : a.horasExtrasDisplay}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="px-2 py-1 font-bold text-right"
                    >
                      Total:
                    </TableCell>
                    <TableCell className="px-2 py-1 font-bold">
                      {formatMinutesToTime(data.totalHorasLaboradas)}
                    </TableCell>
                    <TableCell className="px-2 py-1 font-bold">
                      {formatMinutesToTime(data.totalHorasExtras)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
