# Juego de Equipos y Jugadores para Streamers

Página web en tiempo real para un juego de 2 personas con sincronización perfecta, sin necesidad de backend.

## 🎮 ¿Cómo funciona?

1. **Jugador 1**: Abre la página, ingresa su nombre y crea una partida
2. **Jugador 2**: Ingresa su nombre y se une usando el código compartido
3. **Cuenta regresiva sincronizada**: Ambos ven la misma cuenta regresiva (3, 2, 1, ¡YA!)
4. **Botón de acción**: Después de "¡YA!" aparece un botón. ¡El primero en presionarlo gana!
5. **Resultado**: Ambos jugadores ven quién fue más rápido y por cuántos milisegundos

## 🚀 Cómo usar

1. Abre el archivo `index.html` en tu navegador
2. **Jugador 1 (Anfitrión)**:
   - Escribe tu nombre
   - Haz clic en "Crear Partida"
   - Comparte el código que aparece con el otro jugador
3. **Jugador 2**:
   - Escribe tu nombre
   - Haz clic en "Unirse a Partida"
   - Ingresa el código y únete
4. ¡El juego comenzará automáticamente!

## ✨ Características

- ✅ **Sin backend**: Usa PeerJS para conexiones P2P directas
- ✅ **Sincronización perfecta**: La cuenta regresiva está sincronizada en ambas pantallas
- ✅ **Detección de velocidad**: Mide quién presiona el botón primero con precisión de milisegundos
- ✅ **Sistema de salas**: Usa códigos únicos para crear partidas privadas
- ✅ **Responsive**: Funciona en computadoras y dispositivos móviles
- ✅ **Visual atractivo**: Diseño moderno con animaciones suaves

## 🔧 Tecnologías

- **HTML5 + CSS3**: Interfaz moderna y responsive
- **JavaScript**: Lógica del juego
- **PeerJS**: Conexiones peer-to-peer sin servidor (WebRTC)

## 📝 Notas importantes

- Ambos jugadores necesitan tener acceso a internet
- No se requiere instalar nada, solo abrir el HTML en un navegador moderno
- Los navegadores pueden pedir permiso para establecer conexiones P2P
- Si no conecta, asegúrate de que tu firewall/antivirus no esté bloqueando las conexiones WebRTC

## 🎯 Uso para streamers

Perfecto para:

- Eliminar el delay de Discord/llamadas de voz
- Juegos de reacción en vivo
- Competencias de velocidad entre streamers
- Contenido interactivo con sincronización precisa

## 🛠️ Personalización

Puedes modificar:

- **style.css**: Colores, fuentes, animaciones
- **game.js**: Duración de la cuenta regresiva, mensajes, lógica del juego
- **index.html**: Estructura y textos

## 🔄 Versión

v1.0 - Febrero 2026
