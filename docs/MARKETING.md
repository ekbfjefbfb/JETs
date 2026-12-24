# Marketing implacable

## Posicionamiento

> **Tus agentes, tu repositorio, tu máquina. Una sola fuente de verdad.**

JET no es otro chat de IA. Es el plano de control local para equipos que ya
trabajan con agentes: tareas, ownership, evidencia, GitHub y PTYs reales, sin
backend ni telemetría.

Prueba, no promesa:

- `jet verify` ejecuta los comandos y firma la evidencia.
- Releases con GPG, SBOM y huella publicada.
- Cambiar de proyecto no pierde agentes.
- Todo el estado es texto y Git.

## Mensaje por perfil

| Perfil | Dolor | Mensaje | CTA |
|---|---|---|---|
| Indie | Agentes dispersos | “Todos tus agentes en una ventana, sin nube” | Descargar |
| Tech lead | Nadie sabe qué pasa | “Bandeja, evidencia y handoff para tu equipo” | Ver demo |
| Platform | Miedo a supply chain | “MCP local, firmas y SBOM verificables” | Leer seguridad |
| Agencia | Cambios de proyecto | “Cambia de repo sin perder sesiones” | Descargar |
| Maintainer | Triage manual | “Issues, PRs y tareas en el mismo flujo” | Probar |

## Canales y orden

1. **GitHub**: README con demo de 60 s, capturas, verificación de firma y
   issues públicas con etiquetas de seguimiento.
2. **Hacker News**: Show HN con un caso real, no una landing genérica.
3. **Reddit**: r/LocalLLaMA (agentes locales), r/ExperiencedDevs (equipo y
   proceso). Sin spam cruzado.
4. **YouTube**: 3 vídeos: 60 s de producto, 5 min de flujo con dos agentes,
   10 min de seguridad y verificación.
5. **LinkedIn/X**: clip corto + dato concreto; no hilos de humo.
6. **Newsletters**: Console, DevEx y boletines de ingeniería de producto.
7. **Product Hunt**: solo cuando la demo y los instaladores estén pulidos.
8. **Conferencias**: AI Engineer, meetups locales y eventos de DevEx. Charla
   técnica, no demo comercial.

## Activos que faltan

- Vídeo demo de 60 s con dos agentes y cambio de proyecto.
- Página `/security` con huella, SBOM y cómo verificar.
- Página `/compare` honesta: JET vs terminal sola vs chat web.
- Tres casos de uso reales con capturas y tiempos.
- Changelog público y RSS.
- Formulario de beta con consentimiento explícito (sin tracker oculto).

## Reglas

- No sugerir que el código se publica: JET es propietario y de código privado.
- No prometer “cero configuración” si hace falta instalar dependencias
  externas.
- No anunciar plataformas no publicadas: JET solo distribuye binarios para
  Linux x86_64 y Windows x86_64; macOS no está soportado.
- No inventar benchmarks ni usuarios.
- No usar testimonios sin permiso.
- No esconder que Windows no lleva firma Authenticode.

## Métricas

- instalaciones verificadas (descargas de `SHA256SUMS` y binarios);
- activación: primer proyecto + primera tarea + primer agente;
- retención a 7/30 días;
- issues respondidos en <48 h;
- fallos de instalación por sistema;
- conversión a beta/enterprise.

Sin telemetría, las métricas se miden por descargas públicas, issues y
formularios voluntarios. No se espía al usuario para tener un dashboard.
