Instrucciones para integrar `SET_UPMODELADO.blend` como modelo Web (glTF/.glb)

Resumen
- Este prototipo carga un archivo glTF binario llamado `SET_UPMODELADO.glb` desde `src/models/`.
- Si tienes `SET_UPMODELADO.blend`, debes exportarlo desde Blender como `glTF Binary (.glb)` y colocar el archivo en `src/models/`.

Exportar desde Blender (GUI)
1. Abre `SET_UPMODELADO.blend` en Blender.
2. Selecciona todos los objetos del modelo y aplica transformaciones: `Ctrl+A` → `Rotation & Scale`.
3. Archivo → Exportar → `glTF 2.0`.
4. En el panel de exportación:
   - Formato: `glTF Binary (.glb)` (archivo único, recomendado)
   - Exportar: `Selected Objects` si sólo quieres exportar parte del .blend
   - Preservar transformaciones y materiales (embed textures).
5. Guarda como `SET_UPMODELADO.glb` en la carpeta del proyecto `src/models/`.

Exportar desde línea de comandos (opcional)
Si tienes Blender instalado y prefieres la línea de comandos (Windows PowerShell):

```powershell
"C:\Program Files\Blender Foundation\Blender 3.5\blender.exe" --background "C:\ruta\a\SET_UPMODELADO.blend" --python-expr "import bpy; bpy.ops.export_scene.gltf(filepath='C:/ruta/a/proyecto/src/models/SET_UPMODELADO.glb', export_format='GLB')"
```

(Ajusta las rutas según tu instalación y versión de Blender.)

Probar localmente
Para que el navegador permita cargar el modelo, ejecuta un servidor local en la carpeta del proyecto. Desde PowerShell en la raíz del proyecto:

```powershell
python -m http.server 8000
```

Luego abre en el navegador: `http://localhost:8000/` y ve la página.

Alternativas con Node.js:
- `npx http-server -p 8000`

Consejos de calidad
- Aplica `Ctrl+A` → `Rotation & Scale` en Blender antes de exportar.
- Usa texturas empaquetadas o rutas relativas al exportar para que queden dentro del `.glb`.
- Si el modelo es muy pesado, prueba reducir polígonos o usar texturas más pequeñas.

Soporte
Si quieres que yo convierta tu `.blend` a `.glb`, súbeme `SET_UPMODELADO.blend` aquí y yo te doy instrucciones o —si me das permiso— intento convertir localmente usando un script si Blender está disponible en tu máquina.
