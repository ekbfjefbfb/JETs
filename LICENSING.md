# Licencia y modelo de negocio

## Decisión actual

- **Aplicación:** propietaria y de código privado. El código fuente no se
  publica ni se licencia para uso público, modificación o redistribución.
- **Documentación y capturas:** todos los derechos reservados; se permite
  enlazar y citar fragmentos breves con atribución.
- **Marca:** `TRADEMARKS.md`. El nombre, logotipo e identidad visual de JET
  pertenecen a JET.

## Por qué código privado

El código público se puede modificar y redistribuir; versiones alteradas con el
nombre de JET pueden dañar a usuarios y empresas. La decisión es proteger la
integridad del binario que se ejecuta y el trabajo invertido en el producto.

La confianza no depende de publicar el código: se gana con binarios firmados,
sumas SHA-256, SBOM por versión, instaladores fail-closed, ausencia de
telemetría y límites declarados en `trust.html`.

## Alternativas evaluadas

| Modelo | Auditoría | Adopción | Protección comercial |
|---|---|---|---|
| MIT/Apache | Sí | Máxima | Baja |
| MPL-2.0 | Sí | Alta | Media (núcleo abierto) |
| AGPL-3.0 | Sí | Media/baja en empresas | Media (dual) |
| FSL-1.1-Apache | Sí | Media | Alta temporal (2 años) |
| BSL 1.1 | Sí | Media/baja | Alta temporal |
| Propietaria | Solo con NDA/auditoría | Baja | Alta |

Se elige propietaria y de código privado. Las auditorías externas, si se
hacen, serán bajo NDA y con resultado publicado.

## Requisito legal

Esta decisión debe revisarla un abogado antes de una ronda, venta de empresa o
contrato enterprise. El mantenedor es el titular actual del copyright.
