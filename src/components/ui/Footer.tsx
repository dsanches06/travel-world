import { Camera, Heart, Plane } from "lucide-react";

const benefits = [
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
          <a
            aria-label="LinkedIn"
            href="https://www.linkedin.com/in/danilson-sanches/"
            rel="noreferrer"
            target="_blank"
          >
            <i aria-hidden="true" className="fab fa-linkedin-in" />
          </a>
          <a
            aria-label="GitHub"
            href="https://github.com/dsanches06/travel-world"
            rel="noreferrer"
            target="_blank"
          >
            <i aria-hidden="true" className="fab fa-github" />
          </a>
        </div>
      </div>
    </footer>
  );
}
