# 🤖 Chatbot de Discord con Gemini AI

Bot de Discord inteligente que utiliza la API de Google Gemini para mantener conversaciones naturales.

## 📋 Características

- ✅ Conversaciones naturales usando Gemini Pro
- 💬 Responde cuando es mencionado o en mensajes directos
- 🧠 Mantiene historial de conversación por canal
- 🔄 Comando para limpiar historial
- 📝 Manejo de mensajes largos (divide automáticamente)

## 🔧 Requisitos Previos

- Node.js (versión 16 o superior)
- npm o yarn
- Una cuenta de Discord y un bot creado en el [Portal de Desarrolladores de Discord](https://discord.com/developers/applications)
- Una API key de Google Gemini desde [Google AI Studio](https://makersuite.google.com/app/apikey)

## 📦 Instalación

1. **Clona o descarga este proyecto**

2. **Instala las dependencias:**
   ```bash
   npm install
   ```

3. **Configura las variables de entorno:**
   
   Copia el archivo `.env.example` a `.env`:
   ```bash
   cp .env.example .env
   ```
   
   Edita el archivo `.env` con tus credenciales:
   ```env
   DISCORD_TOKEN=tu_token_de_bot_aqui
   DISCORD_CLIENT_ID=1437236003717775394
   DISCORD_PUBLIC_KEY=fed1a7106bd78c1dd84fe42e8099c1b47d27e807a7dfa70c0e8a91aa8215bf20
   GEMINI_API_KEY=AIzaSyD3tIVetem9UmwIToWq75drfapcV0h1bE8
   ```

## 🚀 Obtener el Token del Bot de Discord

1. Ve al [Portal de Desarrolladores de Discord](https://discord.com/developers/applications)
2. Selecciona tu aplicación (ID: 1437236003717775394)
3. Ve a la sección **Bot** en el menú lateral
4. Haz clic en **Reset Token** o copia el token existente
5. Copia el token y pégalo en `DISCORD_TOKEN` en tu archivo `.env`

### Permisos Necesarios del Bot

Al invitar el bot a tu servidor, necesitarás los siguientes permisos:
- ✅ Read Messages/View Channels
- ✅ Send Messages
- ✅ Read Message History
- ✅ Mention Everyone (opcional)

**Intents requeridos** (en el Portal de Desarrolladores):
- ✅ MESSAGE CONTENT INTENT
- ✅ GUILD MESSAGES

## 🎯 Uso

### Iniciar el bot:
```bash
npm start
```

### Modo desarrollo (con auto-reinicio):
```bash
npm run dev
```

### Interactuar con el bot:

1. **En un servidor:** Menciona al bot seguido de tu mensaje
   ```
   @NombreDelBot ¿Cuál es la capital de Francia?
   ```

2. **En mensaje directo:** Simplemente envía tu mensaje
   ```
   Hola, ¿cómo estás?
   ```

3. **Limpiar historial:** Usa el comando
   ```
   !limpiar
   ```
   o
   ```
   !clear
   ```

## 📁 Estructura del Proyecto

```
chatbot-discord-gemini/
├── bot.js              # Código principal del bot
├── package.json        # Dependencias y scripts
├── .env               # Variables de entorno (no subir a git)
├── .env.example       # Ejemplo de variables de entorno
├── .gitignore         # Archivos a ignorar en git
└── README.md          # Este archivo
```

## 🛠️ Tecnologías Utilizadas

- **Discord.js v14** - Librería para interactuar con la API de Discord
- **Google Generative AI** - SDK para la API de Gemini
- **dotenv** - Gestión de variables de entorno
- **Node.js** - Entorno de ejecución

## ⚙️ Configuración Avanzada

### Modificar el modelo de Gemini

En `bot.js`, línea 16, puedes cambiar el modelo:
```javascript
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
```

Modelos disponibles:
- `gemini-pro` - Modelo estándar
- `gemini-pro-vision` - Para procesamiento de imágenes (requiere código adicional)

### Ajustar parámetros de generación

En `bot.js`, líneas 55-58:
```javascript
generationConfig: {
    maxOutputTokens: 1000,  // Longitud máxima de respuesta
    temperature: 0.9,        // Creatividad (0.0 - 1.0)
}
```

## 🐛 Solución de Problemas

### El bot no responde:
- ✅ Verifica que el token sea correcto
- ✅ Asegúrate de que el bot tenga los permisos necesarios
- ✅ Confirma que MESSAGE CONTENT INTENT esté habilitado

### Error de API de Gemini:
- ✅ Verifica que tu API key sea válida
- ✅ Revisa que no hayas excedido la cuota gratuita

### El bot se desconecta:
- ✅ Revisa los logs de error en la consola
- ✅ Asegúrate de tener una conexión estable a internet

## 📝 Notas Importantes

⚠️ **SEGURIDAD:** 
- Nunca compartas tu archivo `.env` o tus tokens/API keys
- No subas el archivo `.env` a repositorios públicos
- El archivo `.gitignore` ya está configurado para proteger tus credenciales

⚠️ **LÍMITES:**
- La API gratuita de Gemini tiene límites de uso
- Discord tiene límites de rate limiting (no enviar demasiados mensajes rápidamente)

## 📄 Licencia

MIT License - Libre para usar y modificar

## 🤝 Contribuciones

¡Las contribuciones son bienvenidas! Si encuentras algún error o tienes sugerencias, no dudes en crear un issue o pull request.

---

Hecho con ❤️ usando Discord.js y Google Gemini
