# 📺 Control Remoto para Samsung Smart TV (Extensión de Chrome)

Una extensión ligera para Google Chrome que replica el diseño del **Samsung Smart One Remote** y te permite controlar tu televisor Samsung Smart TV (Tizen OS, 2016 en adelante) directamente desde la barra del navegador en tu red local.

## ✨ Características

* **Diseño fiel al control original:** Interfaz oscura minimalista con rueda de navegación circular (D-Pad), palancas integradas de Volumen (`+ / - / Mute`) y Canales (`^ / v / Lista`), además de botones de Volver, Home y Play/Pausa.
* **Teclado de la PC a la TV:** Incluye un cuadro de texto para escribir desde la computadora (ideal para buscar en YouTube, Netflix o el navegador) y enviarlo directo a la pantalla con un Enter.
* **Accesos rápidos a apps:** Botones dedicados para **Netflix**, **Prime Video**, **Disney+** y el navegador web (**WWW**).
* **Conexión directa sin servidores externos:** Se comunica directamente por WebSocket (`wss://IP:8002`) dentro de tu propia red Wi-Fi. Guarda automáticamente la IP y el token de autorización en `chrome.storage.local`.

## ⚠️ Requisitos y limitaciones

* **Compatibilidad:** Televisores Samsung Smart TV con sistema operativo **Tizen (2016 en adelante)**.
* **Misma red:** La computadora y la TV deben estar conectadas al mismo router / red Wi-Fi.
* **Sobre el encendido:** Sirve para **controlar y apagar** la TV. Encenderla desde cero cuando está apagada no es posible desde una extensión de Chrome debido a que los navegadores bloquean el envío de paquetes UDP crudos (*Wake-on-LAN*), además de que muchos modelos de TV desconectan su placa Wi-Fi en reposo.

## 🚀 Instalación (Modo Desarrollador)

1. Descargá este repositorio (botón verde **`<> Code`** → **`Download ZIP`**) y descomprimilo en una carpeta.
2. Abrí Google Chrome y entrá a `chrome://extensions/`.
3. Activá el interruptor **Modo de desarrollador** (arriba a la derecha).
4. Hacé clic en **Cargar descomprimida** y seleccioná la carpeta donde guardaste los archivos.
5. Fijá la extensión **Control Samsung TV** en la barra superior de Chrome.

## 🔐 Primera vinculación (Certificado SSL)

Como los televisores Samsung usan un certificado local autofirmado en el puerto `8002`, Chrome puede bloquear la primera conexión:
1. Abrí una pestaña en Chrome y entrá a `https://192.168.0.XX:8002` (reemplazando `XX` por el número final de la IP de tu TV).
2. Hacé clic en **Configuración avanzada** → **Continuar a 192.168.0.XX (sitio no seguro)**.
3. Cerrá esa pestaña, abrí la extensión, poné tu IP, tocá **OK** y aceptá el cartel de permiso en la pantalla de tu TV.
