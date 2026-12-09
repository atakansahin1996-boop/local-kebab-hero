const Footer = () => (
  <footer className="bg-secondary border-t border-border py-10">
    <div className="container text-center space-y-4">
      <p className="text-foreground/80 text-sm max-w-xl mx-auto">
        Servicio de kebab a domicilio en Moratalaz, Valdebernardo y Vicálvaro. Pedido online rápido para recoger en local o entrega en casa.
      </p>

      <div className="space-y-4 max-w-3xl mx-auto">
        <a
          href="https://maps.google.com/maps?cid=12495550150651048648"
          target="_blank"
          rel="noreferrer"
          className="inline-block text-sm text-foreground/90 underline decoration-border underline-offset-4 hover:text-foreground transition-colors"
        >
          Almas Comilonas · Calle Doctor García Tapia, 159 · 28030 Madrid (Moratalaz)
        </a>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href="tel:+34917523260"
            className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:brightness-110 transition"
          >
            Llamar: 917 52 32 60
          </a>
          <a
            href="https://wa.me/34697878655"
            className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg border border-border px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
          >
            WhatsApp: 697 87 86 55
          </a>
        </div>

        <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed max-w-2xl mx-auto">
          Horario del local: martes a domingo 12:00–16:00 · noches mar–jue 19:00–23:00, vie–dom 19:00–23:30 · lunes cerrado
        </p>
      </div>

      <p className="text-muted-foreground text-xs">
        © {new Date().getFullYear()} Almas Comilonas. Todos los derechos reservados.
      </p>
    </div>
  </footer>
);

export default Footer;
