import { useState, useEffect, useRef } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import api from "@/utils/axios";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";
import { crearLog } from "@/utils/logs";
import { useUser } from "@/utils/UserContext";
import { getUserIdFromToken } from "@/pages/auth/auth";

const nameRegex = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/;
const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&._-]).{12,}$/;

const profileFormSchema = z
  .object({
    nombre: z
      .string()
      .min(2, { message: "El nombre debe tener al menos 2 caracteres." })
      .regex(nameRegex, {
        message: "El nombre solo debe contener letras y espacios.",
      })
      .refine((val) => !/<.*?>/.test(val), {
        message: "No se permiten etiquetas HTML.",
      }),
    apellido: z
      .string()
      .min(2, { message: "El apellido debe tener al menos 2 caracteres." })
      .regex(nameRegex, {
        message: "El apellido solo debe contener letras y espacios.",
      })
      .refine((val) => !/<.*?>/.test(val), {
        message: "No se permiten etiquetas HTML.",
      }),
    email: z.string().email({
      message: "Por favor, introduce un correo electrónico válido.",
    }),
    password: z
      .string()
      .regex(passwordRegex, {
        message:
          "La contraseña debe tener al menos 12 caracteres, una mayúscula, una minúscula, un número y un carácter especial.",
      })
      .optional()
      .or(z.literal("")),
    confirmPassword: z.string().optional().or(z.literal("")),
  })
  .refine(
    (data) => {
      if (data.password || data.confirmPassword) {
        return data.password === data.confirmPassword;
      }
      return true;
    },
    {
      message: "Las contraseñas no coinciden",
      path: ["confirmPassword"],
    }
  );

const ProfilePage = () => {
  const { user, setUser } = useUser() || {};
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userData, setUserData] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const lastSubmitRef = useRef(0);

  const form = useForm({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      nombre: "",
      apellido: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onChange",
    reValidateMode: "onChange",
  });

  const { handleSubmit, watch, reset } = form;

  const watchedValues = watch();
  const password = watchedValues.password;
  const confirmPassword = watchedValues.confirmPassword;
  const showPasswordMatch = password && confirmPassword;
  const passwordsMatch = password === confirmPassword && password.length > 0;

  // Dirty check: detectar si realmente hubo algún cambio respecto a los datos cargados
  const hasChanges = Boolean(
    userData && (
      (watchedValues.nombre || "").trim() !== (userData.nombre || "").trim() ||
      (watchedValues.apellido || "").trim() !== (userData.apellido || "").trim() ||
      (watchedValues.email || "").trim() !== (userData.email || "").trim() ||
      (watchedValues.password && watchedValues.password.trim() !== "")
    )
  );

  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);
      try {
        const response = await api.get("/usuarios/perfil");
        const data = response.data;
        setUserData(data);

        reset({
          nombre: data.nombre || "",
          apellido: data.apellido || "",
          email: data.email || "",
          password: "",
          confirmPassword: "",
        });
      } catch (e) {
        // Fallback en caso de necesitar ID explícito
        const userId = user?.userId || getUserIdFromToken();
        if (userId) {
          try {
            const fallbackRes = await api.get(`/usuarios/${userId}`);
            const data = fallbackRes.data;
            setUserData(data);
            reset({
              nombre: data.nombre || "",
              apellido: data.apellido || "",
              email: data.email || "",
              password: "",
              confirmPassword: "",
            });
            return;
          } catch (fallbackErr) {
            console.error("Error al cargar datos del usuario:", fallbackErr);
          }
        }
        console.error("Error al cargar datos del usuario:", e);
        toast.error("No se pudieron cargar los datos del perfil");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user?.userId, reset]);

  const onSubmit = async (values) => {
    // 1. Dirty check: No enviar solicitud si nada cambió
    if (!hasChanges) {
      toast.info("No se han detectado cambios para actualizar.");
      return;
    }

    // 2. Rate limiting frontend: Prevenir spam de clics rápidos (mínimo 2 segundos entre intentos)
    const now = Date.now();
    if (now - lastSubmitRef.current < 2000) {
      toast.warning("Por favor espera un momento antes de volver a guardar.");
      return;
    }
    lastSubmitRef.current = now;

    setSaving(true);
    try {
      const payload = {
        nombre: values.nombre,
        apellido: values.apellido,
        email: values.email,
      };

      if (values.password && values.password.trim() !== "") {
        payload.password = values.password;
      }

      let response;
      try {
        response = await api.put("/usuarios/perfil", payload);
      } catch (perfilErr) {
        // Fallback hacia endpoint por ID si es necesario
        const userId = user?.userId || getUserIdFromToken();
        if (userId && userData) {
          const fallbackUser = {
            ...userData,
            ...payload,
            user: values.email ? values.email.split("@")[0] : userData.user,
          };
          response = await api.put(`/usuarios/${userId}`, fallbackUser);
        } else {
          throw perfilErr;
        }
      }

      toast.success("Perfil actualizado correctamente", {
        richColors: true,
      });

      const userId = user?.userId || getUserIdFromToken() || response?.data?.id;
      if (userId) {
        await crearLog(
          `INFO: Perfil actualizado por el usuario ${userId}`,
          userId
        );
      }

      if (response?.data) {
        setUserData(response.data);
      }
      if (setUser) {
        setUser((prev) =>
          prev
            ? { ...prev, nombre: values.nombre, apellido: values.apellido, email: values.email }
            : prev
        );
      }

      reset({
        nombre: values.nombre,
        apellido: values.apellido,
        email: values.email,
        password: "",
        confirmPassword: "",
      });
    } catch (err) {
      console.error("Error al actualizar perfil:", err);
      const errMsg =
        err.response?.data?.mensaje ||
        err.response?.data?.message ||
        err.message ||
        "Error al actualizar el perfil";
      toast.error(typeof errMsg === "string" ? errMsg : "Error al actualizar el perfil", {
        richColors: true,
      });
      const userId = user?.userId || getUserIdFromToken();
      if (userId) {
        await crearLog(
          `ERROR: Error al actualizar perfil: ${err.message}`,
          userId
        );
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-4rem)]">
        <p className="text-sm text-muted-foreground">Cargando perfil...</p>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center min-h-[calc(100vh-4rem)] py-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-base sm:text-lg">Editar Perfil</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="nombre"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs md:text-[13px] sm:text-sm">
                      Nombre
                    </FormLabel>
                    <FormControl>
                      <Input
                        className="text-xs md:text-[13px] sm:text-sm"
                        placeholder="Nombre"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-xs md:text-[13px] sm:text-sm" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="apellido"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs md:text-[13px] sm:text-sm">
                      Apellido
                    </FormLabel>
                    <FormControl>
                      <Input
                        className="text-xs md:text-[13px] sm:text-sm"
                        placeholder="Apellido"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-xs md:text-[13px] sm:text-sm" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs md:text-[13px] sm:text-sm">
                      Correo
                    </FormLabel>
                    <FormControl>
                      <Input
                        className="text-xs md:text-[13px] sm:text-sm"
                        placeholder="Correo"
                        type="email"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-xs md:text-[13px] sm:text-sm" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs md:text-[13px] sm:text-sm">
                      Nueva Contraseña
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          className="text-xs md:text-[13px] sm:text-sm pr-10"
                          placeholder="Nueva Contraseña"
                          type={showPassword ? "text" : "password"}
                          {...field}
                        />
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground"
                        >
                          {showPassword ? (
                            <EyeOff className="w-5 h-5" />
                          ) : (
                            <Eye className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </FormControl>
                    <span className="text-[11px] text-muted-foreground">
                      Mínimo 12 caracteres, una mayúscula, una minúscula, un
                      número y un carácter especial.
                    </span>
                    <FormMessage className="text-xs md:text-[13px] sm:text-sm" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs md:text-[13px] sm:text-sm">
                      Confirmar Contraseña
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          className="text-xs md:text-[13px] sm:text-sm pr-10"
                          placeholder="Confirmar Contraseña"
                          type={showConfirmPassword ? "text" : "password"}
                          {...field}
                        />
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={() => setShowConfirmPassword((v) => !v)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="w-5 h-5" />
                          ) : (
                            <Eye className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs md:text-[13px] sm:text-sm" />
                  </FormItem>
                )}
              />

              {showPasswordMatch && (
                <p
                  className={`text-xs md:text-[13px] sm:text-sm ${
                    passwordsMatch ? "text-green-500" : "text-red-500"
                  }`}
                >
                  {passwordsMatch
                    ? "Las contraseñas coinciden"
                    : "Las contraseñas no coinciden"}
                </p>
              )}

              <Button
                type="submit"
                variant="blue"
                className="text-xs md:text-[13px] sm:text-sm w-full"
                disabled={saving || !hasChanges}
              >
                {saving ? "Guardando..." : hasChanges ? "Actualizar Datos" : "Sin Cambios"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfilePage;
