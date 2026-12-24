export type ModuleStatus = "activo" | "proximamente";

export interface HubModule {
  id: string;
  name: string;
  shortName: string;
  description: string;
  href: string;
  icon: "wallet" | "gamepad" | "home";
  status: ModuleStatus;
  accent: string;
}

export const HUB_MODULES: HubModule[] = [
  {
    id: "finanzas",
    name: "Finanzas Personales",
    shortName: "Finanzas",
    description:
      "Controla tu beca mensual, ingresos extra y gastos por prioridad de necesidad.",
    href: "/finanzas",
    icon: "wallet",
    status: "activo",
    accent: "emerald",
  },
  {
    id: "videojuegos",
    name: "Videojuegos",
    shortName: "Juegos",
    description:
      "Próximo módulo: lista de juegos jugados, pendientes, horas y reseñas personales.",
    href: "/videojuegos",
    icon: "gamepad",
    status: "proximamente",
    accent: "violet",
  },
];
