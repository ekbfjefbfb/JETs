# Telemetría

JET **no tiene telemetría**. No hay analytics, crash reporting remoto, ni
identificadores de instalación.

No se envía:

- qué tareas creas o cierras;
- qué agentes ejecutas;
- rutas, emails, nombres o contenido del repositorio;
- tiempos de uso, versiones de dependencias ni eventos de UI.

Si en el futuro se añade telemetría, será **opt-in explícito**, desactivada por
defecto, documentada aquí y comprobable en el binario y en la pantalla de
Ajustes. Cualquier release que cambie esto debe decirlo en el CHANGELOG y en la
pantalla de Ajustes.

Para diagnóstico, el usuario puede ejecutar `jet doctor` y compartir su salida
manualmente. Esa salida no se envía sola.
