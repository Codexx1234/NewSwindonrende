import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2, Loader2, UserPlus, Shield } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";

export default function UserManagement() {
  const { user: authUser, loading: authLoading } = useAuth();
  const isSuperAdmin = authUser?.role === "super_admin";
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "admin" as "admin" | "super_admin",
  });

  const {
    data: users,
    refetch,
    isLoading,
  } = trpc.auth.listUsers.useQuery(undefined, {
    enabled: isSuperAdmin,
    retry: false,
  });

  const createMutation = trpc.auth.createUser.useMutation({
    onSuccess: () => {
      toast.success("Usuario creado correctamente");
      setIsDialogOpen(false);
      setNewUser({ name: "", email: "", password: "", role: "admin" });
      void refetch();
    },
    onError: err => {
      toast.error(err.message || "Error al crear usuario");
    },
  });

  const deleteMutation = trpc.auth.deleteUser.useMutation({
    onSuccess: () => {
      toast.success("Usuario eliminado");
      void refetch();
    },
    onError: err => {
      toast.error(err.message || "Error al eliminar");
    },
  });

  const handleCreate = () => {
    const name = newUser.name.trim();
    const email = newUser.email.trim().toLowerCase();
    if (!name || !email || !newUser.password) {
      toast.error("Por favor completa todos los campos");
      return;
    }
    if (newUser.password.length < 8) {
      toast.error("La contraseña debe tener al menos 8 caracteres");
      return;
    }
    createMutation.mutate({ ...newUser, name, email });
  };

  const handleDelete = (id: number, email: string | null) => {
    if (
      window.confirm(
        `¿Estás seguro de que querés eliminar al usuario ${email ?? `#${id}`}?`
      )
    ) {
      deleteMutation.mutate({ id });
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isSuperAdmin) {
    return (
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Acceso restringido</CardTitle>
          <CardDescription>
            La gestión de usuarios está disponible únicamente para el
            superadministrador.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Gestión de Usuarios</h1>
          <p className="text-muted-foreground mt-2">
            Administra los accesos al panel de control. Solo el Superadmin puede
            realizar estas acciones.
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <UserPlus className="h-4 w-4" />
              Nuevo Usuario
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Crear Nuevo Usuario</DialogTitle>
              <DialogDescription>
                Ingresa los datos para el nuevo administrador. Se le asignará
                una contraseña inicial.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre Completo</Label>
                <Input
                  id="name"
                  value={newUser.name}
                  onChange={e =>
                    setNewUser({ ...newUser, name: e.target.value })
                  }
                  placeholder="Ej: Juan Pérez"
                  maxLength={120}
                  autoComplete="name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Correo Electrónico</Label>
                <Input
                  id="email"
                  type="email"
                  value={newUser.email}
                  onChange={e =>
                    setNewUser({ ...newUser, email: e.target.value })
                  }
                  placeholder="admin@newswindon.com"
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  value={newUser.password}
                  onChange={e =>
                    setNewUser({ ...newUser, password: e.target.value })
                  }
                  placeholder="Mínimo 8 caracteres"
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Rol</Label>
                <Select
                  value={newUser.role}
                  onValueChange={value => {
                    if (value === "admin" || value === "super_admin") {
                      setNewUser({ ...newUser, role: value });
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un rol" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Administrador</SelectItem>
                    <SelectItem value="super_admin">Superadmin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button
                onClick={handleCreate}
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                Crear Usuario
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Usuarios Registrados</CardTitle>
          <CardDescription>
            Lista de personas con acceso al sistema.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Método</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users?.map(managedUser => (
                <TableRow key={managedUser.id}>
                  <TableCell className="font-medium">
                    {managedUser.name}
                  </TableCell>
                  <TableCell>{managedUser.email}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        managedUser.role === "super_admin"
                          ? "bg-purple-100 text-purple-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {managedUser.role === "super_admin" ? (
                        <Shield className="h-3 w-3 mr-1" />
                      ) : null}
                      {managedUser.role === "super_admin"
                        ? "Superadmin"
                        : "Admin"}
                    </span>
                  </TableCell>
                  <TableCell className="capitalize">
                    {managedUser.loginMethod || "Local"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() =>
                        handleDelete(managedUser.id, managedUser.email)
                      }
                      disabled={
                        deleteMutation.isPending ||
                        managedUser.id === authUser?.id
                      }
                      aria-label={`Eliminar usuario ${managedUser.email ?? managedUser.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
