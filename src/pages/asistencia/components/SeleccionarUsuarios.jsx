import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { ChevronDown, Search, UserPlus, Users } from "lucide-react";

export default function SeleccionarUsuarios({
  open,
  setOpen,
  cargando,
  usuariosDisponibles,
  agregarUsuario,
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center mb-2 sm:mb-3">
        <Users className="mr-2 h-5 w-5 text-muted-foreground" />
        <h3 className="font-semibold text-xs md:text-[13px] sm:text-sm">
          Seleccionar Usuarios
        </h3>
      </div>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
          >
            <span className="text-xs md:text-[13px] sm:text-sm">
              Seleccionar usuarios...
            </span>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0">
          <Command>
            <CommandInput
              placeholder="Buscar usuario..."
              className="h-9"
              icon={Search}
            />
            <CommandEmpty>No se encontraron usuarios.</CommandEmpty>
            <CommandGroup className="max-h-[200px] overflow-auto">
              {cargando ? (
                <div className="p-2 text-center text-xs text-muted-foreground">
                  Cargando usuarios...
                </div>
              ) : usuariosDisponibles.length === 0 ? (
                <div className="p-2 text-center text-xs text-muted-foreground">
                  Todos los usuarios han sido seleccionados
                </div>
              ) : (
                usuariosDisponibles.map((usuario) => (
                  <CommandItem
                    key={usuario.id}
                    value={`${usuario.nombre} ${usuario.apellido}`}
                    onSelect={() => agregarUsuario(usuario)}
                    className="cursor-pointer"
                  >
                    <UserPlus className="mr-2 h-4 w-4" />
                    {usuario.nombre} {usuario.apellido}
                    <span className="ml-2 text-xs text-muted-foreground">
                      ({usuario.cedula})
                    </span>
                  </CommandItem>
                ))
              )}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>

      <div className="text-xs md:text-[13px] sm:text-sm text-muted-foreground mt-2">
        {usuariosDisponibles.length} usuarios disponibles para seleccionar
      </div>
    </div>
  );
}
