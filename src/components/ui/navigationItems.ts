import { Heart, House, Info, Star } from "lucide-react";

const navigationItems = [
  { to: "/", label: "Início", Icon: House },
  { to: "/destinos", label: "Destinos", Icon: Star },
  { to: "/favoritos", label: "Favoritos", Icon: Heart },
  { to: "/sobre", label: "Sobre", Icon: Info },
];

export default navigationItems;
