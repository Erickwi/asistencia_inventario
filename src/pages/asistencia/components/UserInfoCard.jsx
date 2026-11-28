import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function UserInfoCard({ userInfo }) {
  if (!userInfo) return null;

  return (
    <div className="mt-4 w-full">
      <Card>
        <CardHeader>
          <CardTitle className="text-center">
            {userInfo.nombre} {userInfo.apellido}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p>Cédula: {userInfo.cedula}</p>
          <p>Departamento: {userInfo.departamentoNombre}</p>
        </CardContent>
      </Card>
    </div>
  );
}
