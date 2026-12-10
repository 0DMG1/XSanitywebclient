import os
import json
import shutil

# ==========================================
#     RUTAS LOCALES DE TU EMULADOR XSANITY
# ==========================================
RUTA_SONGS_LOCAL = r"E:\xsanity new\Xsanity 0.98.0 By Shadow1521\Songs"
RUTA_REACTS_LOCAL = r"E:\xsanity new\Xsanity 0.98.0 By Shadow1521\Reacts"  # Ajusta si tu carpeta reacts está en otra ruta

# Carpeta destino dentro de este repositorio web
CARPETA_REACTS_WEB = os.path.join(os.path.dirname(__file__), "reacts")
ARCHIVO_SALIDA = os.path.join(os.path.dirname(__file__), "data.js")

EXTENSIONES_IMAGEN = (".png", ".jpg", ".jpeg", ".gif", ".webp")

def escanear_reacciones():
    os.makedirs(CARPETA_REACTS_WEB, exist_ok=True)
    reacciones = []

    if not os.path.exists(RUTA_REACTS_LOCAL):
        print(f"[AVISO] No se encontró la carpeta local de reacciones: {RUTA_REACTS_LOCAL}")
        return reacciones

    for archivo in sorted(os.listdir(RUTA_REACTS_LOCAL)):
        if archivo.lower().endswith(EXTENSIONES_IMAGEN):
            origen = os.path.join(RUTA_REACTS_LOCAL, archivo)
            destino = os.path.join(CARPETA_REACTS_WEB, archivo)
            shutil.copy2(origen, destino)

            nombre_sin_ext = os.path.splitext(archivo)[0]
            reacciones.append({
                "nombre": nombre_sin_ext,
                "imagen": f"reacts/{archivo}"
            })

    print(f"[OK] {len(reacciones)} reacciones copiadas y registradas.")
    return reacciones

def escanear_canciones():
    canciones = []
    if not os.path.exists(RUTA_SONGS_LOCAL):
        print(f"[AVISO] No se encontró la carpeta Songs: {RUTA_SONGS_LOCAL}")
        return canciones

    # En StepMania / XSanity la estructura es Songs/<Canal>/<NombreCancion>/
    for canal in sorted(os.listdir(RUTA_SONGS_LOCAL)):
        ruta_canal = os.path.join(RUTA_SONGS_LOCAL, canal)
        if not os.path.isdir(ruta_canal):
            continue

        for cancion in sorted(os.listdir(ruta_canal)):
            ruta_cancion = os.path.join(ruta_canal, cancion)
            if os.path.isdir(ruta_cancion):
                canciones.append({
                    "nombre": cancion,
                    "canal": canal
                })

    print(f"[OK] {len(canciones)} canciones indexadas.")
    return canciones

if __name__ == "__main__":
    reacciones = escanear_reacciones()
    canciones = escanear_canciones()

    contenido_js = (
        "// Archivo generado automáticamente por generar_datos.py\n"
        f"const DATA_REACCIONES = {json.dumps(reacciones, ensure_ascii=False, indent=2)};\n\n"
        f"const DATA_CANCIONES = {json.dumps(canciones, ensure_ascii=False, indent=2)};\n"
    )

    with open(ARCHIVO_SALIDA, "w", encoding="utf-8") as f:
        f.write(contenido_js)

    print(f"\n[LISTO] Se generó {ARCHIVO_SALIDA}. Ya puedes hacer git push para actualizar Vercel.")