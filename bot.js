require('dotenv').config();
const { Client, GatewayIntentBits, Events } = require('discord.js');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const systemPrompt = require('./system-prompt');

console.log('✅ Prompt del sistema cargado correctamente');

// Inicializar el cliente de Discord
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

// Inicializar Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ 
    model: 'gemini-2.5-flash',
    generationConfig: {
        maxOutputTokens: 2000,
        temperature: 0.9,
    }
});

// Almacenar historial de conversaciones por canal
const conversationHistory = new Map();

// Evento cuando el bot está listo
client.once(Events.ClientReady, (c) => {
    console.log(`✅ Bot conectado como ${c.user.tag}`);
    console.log(`🤖 ID de la aplicación: ${process.env.DISCORD_CLIENT_ID}`);
    console.log(`📝 El bot está listo para responder mensajes`);
});

// Evento para manejar mensajes
client.on(Events.MessageCreate, async (message) => {
    // Ignorar mensajes del propio bot
    if (message.author.bot) return;

    // Solo responder cuando el bot es mencionado o en mensajes directos
    const isMentioned = message.mentions.has(client.user);
    const isDM = message.channel.type === 1; // DM channel

    if (!isMentioned && !isDM) return;

    try {
        // Mostrar indicador de "escribiendo..."
        await message.channel.sendTyping();

        // Limpiar el mensaje (remover la mención si existe)
        let userMessage = message.content.replace(`<@${client.user.id}>`, '').trim();
        
        if (!userMessage) {
            await message.reply('¡Hola! 👋 Mencióname con un mensaje y conversaré contigo usando Gemini.');
            return;
        }

        // Obtener o crear historial de conversación para este canal
        const channelId = message.channel.id;
        if (!conversationHistory.has(channelId)) {
            conversationHistory.set(channelId, []);
        }
        const history = conversationHistory.get(channelId);

        // Construir contexto con historial
        let contextPrompt = systemPrompt + '\n\n';
        if (history.length > 0) {
            contextPrompt += 'Conversación anterior:\n';
            // Solo últimos 4 intercambios (8 mensajes)
            const recentHistory = history.slice(-8);
            for (const msg of recentHistory) {
                if (msg.role === 'user') {
                    contextPrompt += `Usuario: ${msg.content}\n`;
                } else {
                    contextPrompt += `Asistente: ${msg.content}\n`;
                }
            }
            contextPrompt += '\n';
        }
        
        // Mensaje completo con contexto
        const fullPrompt = contextPrompt + `Usuario: ${userMessage}\nAsistente:`;

        // Enviar mensaje y obtener respuesta
        const result = await model.generateContent(fullPrompt);
        const response = await result.response;
        let botResponse = response.text();

        // Limpiar y verificar la respuesta
        if (!botResponse || botResponse.trim().length === 0) {
            await message.reply('⚠️ Lo siento, no pude generar una respuesta en este momento. Intenta de nuevo.');
            return;
        }

        // Limpiar caracteres problemáticos
        botResponse = botResponse.trim();

        // Agregar mensajes al historial
        history.push({ role: 'user', content: userMessage });
        history.push({ role: 'assistant', content: botResponse });

        // Limitar el historial
        if (history.length > 20) {
            history.splice(0, history.length - 20);
        }

        // Dividir respuestas largas si exceden el límite de Discord (2000 caracteres)
        if (botResponse.length > 2000) {
            // Dividir por párrafos o saltos de línea primero para mejor legibilidad
            const paragraphs = botResponse.split(/\n\n+/);
            let currentChunk = '';
            
            for (const paragraph of paragraphs) {
                // Si el párrafo solo cabe en el chunk actual
                if ((currentChunk + '\n\n' + paragraph).length <= 1900) {
                    currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
                } else {
                    // Enviar el chunk actual si tiene contenido
                    if (currentChunk.trim()) {
                        await message.reply(currentChunk);
                        await new Promise(resolve => setTimeout(resolve, 500)); // Pequeña pausa
                    }
                    
                    // Si el párrafo es muy largo, dividirlo
                    if (paragraph.length > 1900) {
                        const chunks = paragraph.match(/[\s\S]{1,1900}/g) || [];
                        for (const chunk of chunks) {
                            if (chunk.trim()) {
                                await message.reply(chunk);
                                await new Promise(resolve => setTimeout(resolve, 500));
                            }
                        }
                        currentChunk = '';
                    } else {
                        currentChunk = paragraph;
                    }
                }
            }
            
            // Enviar el último chunk si queda algo
            if (currentChunk.trim()) {
                await message.reply(currentChunk);
            }
        } else {
            await message.reply(botResponse);
        }

    } catch (error) {
        console.error('Error al procesar el mensaje:', error);
        
        let errorMessage = '❌ Lo siento, hubo un error al procesar tu mensaje.';
        
        if (error.message.includes('API key')) {
            errorMessage = '❌ Error: Clave API de Gemini inválida o no configurada.';
        } else if (error.message.includes('quota')) {
            errorMessage = '❌ Error: Se ha excedido la cuota de la API de Gemini.';
        }
        
        await message.reply(errorMessage);
    }
});

// Comando para limpiar el historial de conversación
client.on(Events.MessageCreate, async (message) => {
    if (message.author.bot) return;
    
    if (message.content.toLowerCase() === '!limpiar' || message.content.toLowerCase() === '!clear') {
        conversationHistory.delete(message.channel.id);
        await message.reply('🗑️ Historial de conversación limpiado. ¡Empecemos de nuevo!');
    }
});

// Manejo de errores
client.on(Events.Error, (error) => {
    console.error('Error del cliente de Discord:', error);
});

process.on('unhandledRejection', (error) => {
    console.error('Promesa rechazada no manejada:', error);
});

// Iniciar sesión con el token
client.login(process.env.DISCORD_TOKEN).catch((error) => {
    console.error('❌ Error al iniciar sesión:', error);
    console.log('Verifica que tu DISCORD_TOKEN en el archivo .env sea correcto.');
});
