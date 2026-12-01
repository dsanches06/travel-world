import { Camera, Globe2, Heart, Plane } from "lucide-react";

const benefits = [
  { label: "Explore o mundo", Icon: Globe2 },
  { label: "Planeie a sua viagem", Icon: Plane },
  { label: "Descubra novas culturas", Icon: Heart },
  { label: "Guarde memórias inesquecíveis", Icon: Camera },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-benefits" aria-label="Sobre a TravelWorld">
        {benefits.map(({ label, Icon }) => (
          <div className="footer-benefit" key={label}>
            <Icon aria-hidden="true" size={18} />
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="footer-bottom" id="contato">
        <p>TravelWorld © 2026. Todos os direitos reservados.</p>
        <div className="social-links" aria-label="Redes sociais">
          <span aria-label="Facebook">
            f
          </span>
          <span aria-label="Instagram">
            <Camera aria-hidden="true" size={15} />
          </span>
          <span aria-label="YouTube">
            <span aria-hidden="true" className="play-mark">
              ▶
            </span>
          </span>
          <span aria-label="LinkedIn">
            in
          </span>
        </div>
      </div>
    </footer>
  );
}
