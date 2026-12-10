# Licencia y modelo de negocio

## Decisión actual

- **Código:** MPL-2.0. Es OSI-approved, permite auditar y modificar, exige
  publicar las modificaciones de los archivos cubiertos y permite combinar con
  módulos propietarios en archivos separados.
- **Documentación y capturas:** CC BY 4.0.
- **Marca:** `TRADEMARKS.md`. El código no concede derechos sobre el nombre ni
  el logotipo.

No se usa Apache 2.0.

Cada release publica `jet-<version>-source.tar.gz` con el código fuente
correspondiente a los binarios. Eso cumple la obligación de MPL-2.0 de poner el
Source Code Form a disposición de quien recibe el Executable Form, sin obligar a
abrir el historial completo del repositorio de desarrollo.

## Por qué MPL-2.0 y no MIT/Apache

MIT/Apache permiten que un competidor cierre el código, cambie el nombre y venda
sin devolver nada. MPL mantiene abiertas las mejoras al núcleo y deja espacio
para módulos empresariales propietarios. Es más fácil de aprobar por un
departamento legal que AGPL y no tiene el riesgo de marca de una licencia
source-available propietaria.

## Lo que ninguna licencia resuelve

Si el código es visible, se puede leer e invertir. La licencia cambia lo que es
legal, no lo que es técnicamente posible. Un competidor puede copiar ideas,
reescribir el producto o vender soporte sobre tu código. La defensa real es:

- ejecución y ritmo de producto;
- marca registrada y confianza;
- builds firmados y reproducibles;
- soporte, integraciones y funciones empresariales;
- comunidad y distribución.

## Open core

El núcleo (app, CLI, MCP, sync, agentes) es MPL-2.0. Las funciones empresariales
futuras pueden ser propietarias en archivos separados:

- SSO/SAML y políticas de flota;
- auditoría y exportación de cumplimiento;
- gestión centralizada de agentes;
- soporte con SLA.

Nunca se pone detrás de un pago la seguridad básica ni la verificación de
firmas.

## Alternativas evaluadas

| Licencia | Auditoría | Adopción | Protección comercial |
|---|---|---|---|
| MIT/Apache | Sí | Máxima | Baja |
| MPL-2.0 | Sí | Alta | Media (núcleo abierto) |
| AGPL-3.0 | Sí | Media/baja en empresas | Media (dual) |
| FSL-1.1-Apache | Sí | Media | Alta temporal (2 años) |
| BSL 1.1 | Sí | Media/baja | Alta temporal |
| Propietaria | Solo con NDA/auditoría | Baja | Alta |

Si el objetivo cambia a “proteger el producto a toda costa”, la opción sería
FSL-1.1-Apache-2.0 o código cerrado con auditoría independiente. Eso reduciría
la adopción masiva. Hoy se elige MPL-2.0 por equilibrio.

## Requisito legal

Esta decisión debe revisarla un abogado antes de una ronda, venta de empresa o
contrato enterprise. El mantenedor es el titular actual del copyright; los
contribuidores aceptan MPL-2.0 al enviar un PR.
