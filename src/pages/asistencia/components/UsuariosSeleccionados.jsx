import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Users, X } from "lucide-react";

export default function UsuariosSeleccionados({
  usuariosSeleccionados,
  eliminarUsuario,
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center mb-2 sm:mb-3">
        <UserPlus className="mr-2 h-5 w-5 text-muted-foreground" />
        <h3 className="font-semibold text-xs md:text-[13px] sm:text-sm">
          Usuarios Seleccionados
        </h3>
      </div>

      <div className="border rounded-md p-2 sm:p-3 min-h-[120px] sm:min-h-[200px] max-h-[180px] sm:max-h-[250px] overflow-y-auto bg-muted/30">
        {usuariosSeleccionados.length > 0 ? (
          <div>
            <p className="text-xs text-muted-foreground mb-2">
              Total: {usuariosSeleccionados.length} usuarios
            </p>
            <div className="flex flex-wrap gap-2">
              {usuariosSeleccionados.map((usuario) => (
                <Badge
                  key={usuario.id}
                  variant="secondary"
                  className="pl-2 pr-1 py-1.5 flex items-center gap-1"
                >
                  <span>
                    {usuario.nombre} {usuario.apellido}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-5 w-5 p-0 ml-1 rounded-full"
                    onClick={() => eliminarUsuario(usuario.id)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center text-sm text-muted-foreground">
            <Users className="h-8 w-8 mb-2 opacity-30" />
            <p>No hay usuarios seleccionados</p>
            <p className="text-xs mt-1">
              Seleccione al menos un usuario para el reporte
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
