# Contribuir a JET

Gracias por querer mejorar JET. El proyecto es serio con la evidencia: un PR
sin pruebas no se fusiona.

## Antes de abrir un PR

1. Busca un issue o abre uno con el problema reproducible.
2. Para cambios grandes, acuerda el enfoque antes de escribir 2.000 líneas.
3. No incluyas secretos, tokens, rutas personales ni binarios generados.

## Flujo

```bash
git clone https://github.com/ekbfjefbfb/JET
cd JET
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace -- --test-threads=1
cargo build --release
```

Requisitos del PR:

- problema y solución explicados;
- prueba que falla antes y pasa después (si aplica);
- `cargo fmt`, clippy y tests verdes;
- diff revisado y sin cambios ajenos;
- licencia MPL-2.0 aceptada para el código y CC BY 4.0 para documentación.

## Commits

Mensajes claros y en imperativo: `fix(terminal): ...`, `feat(github): ...`,
`docs(security): ...`. No mezcles refactor, formato y feature en un commit
gigante si se pueden separar.

## Seguridad

No publiques detalles explotables en un issue. Sigue `SECURITY.md`.

## Conducta

Sigue `CODE_OF_CONDUCT.md`. El desacuerdo técnico es bienvenido; el desprecio
a personas no.
