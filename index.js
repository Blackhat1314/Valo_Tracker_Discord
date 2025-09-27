// index.js
import 'dotenv/config';
import { Client, GatewayIntentBits, EmbedBuilder } from 'discord.js';
// import { getPlayerRank } from './server.js';
import {getPlayerRank} from './server.js'

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once('ready', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  try {
    if (message.author.bot) return;

    // Only react to messages that start with !rank
    if (!message.content.toLowerCase().startsWith('!rank')) return;

    const argString = message.content.slice('!rank'.length).trim();
    if (!argString) {
      return message.reply('Usage: `!rank PlayerName#Tag` or `!rank "Player Name" Tag`');
    }

    // Parse flexible formats:
    //  - PLAYER#TAG
    //  - PLAYER TAG  (last token is tag)
    //  - "Player Name" TAG  (quoted name)
    let playerName, tag;
    if (argString.includes('#')) {
      [playerName, tag] = argString.split('#').map(s => s.trim());
    } else {
      // handle quoted name: "My Player" 3957
      const quoteMatch = argString.match(/^"([^"]+)"\s+(.+)$/);
      if (quoteMatch) {
        playerName = quoteMatch[1].trim();
        tag = quoteMatch[2].trim();
      } else {
        const parts = argString.split(/\s+/);
        tag = parts.pop();
        playerName = parts.join(' ');
      }
    }

    if (!playerName || !tag) {
      return message.reply('Could not parse name and tag. Use `!rank PlayerName#Tag`.');
    }

    // Send an initial reply so the user knows we're working
    const loadingMsg = await message.reply(`🔎 Fetching stats for **${playerName}#${tag}**...`);

    // Call your function
    const result = await getPlayerRank(playerName, tag);

    if (!result) {
      return loadingMsg.edit(`⚠️ Could not fetch data for **${playerName}#${tag}**. Try again later.`);
    }

    // Build an embed for a nicer look
    const embed = new EmbedBuilder()
      .setTitle(`🔫 ${result.player || 'Player'} — ${result.rank}`)
    //   .setDescription(`Season: ${result.currentSeason || 'Unknown'}`)
    .setDescription(`**Current Status:** **${result.rank || 'Unknown Rank'}**\n> Season: ${result.currentSeason || 'Unknown'}`)
      .addFields(
        // { name: 'Current Rank', value: `${result.rank || 'Unknown'}` ,inline: true },
        // { name: 'Tier Rating', value: `${result.TierRating || 'Unknown'}`, inline: true },
        // { name: 'Peak Rank', value: `${result.PeakRank || 'Unknown'} (${result.in || '—'})`, inline: true },
        // { name: 'HS %', value: `${result.HeadshotPercentage || 'Unknown'}`, inline: true },
        // { name: 'Account Level', value: `${result.AccountLevel || 'Unknown'}`, inline: true },

            {
                name: '🏆 PEAK RANK', 
                value: `**${result.PeakRank || '—'}**\n(${result.in || '—'})`, 
                inline: true 
            },
            { 
                name: '📈 TIER RATING (RR)', 
                value: `**${result.TierRating || '—'}**`, 
                inline: true 
            },

            // --- Separator for next set of stats ---
            { name: '\u200B', value: '\u200B', inline: false }, // Invisible field for separation

            // ACCOUNT/PERFORMANCE STATS
            { 
                name: '🎯 HS %', 
                value: `**${result.HeadshotPercentage || '—'}**`, 
                inline: true 
            },
            { 
                name: '⭐ ACCOUNT LEVEL', 
                value: `**${result.AccountLevel || '—'}**`, 
                inline: true 
            },

            
      )
      .setFooter({ text: 'Dominate the field, Agent.' })

      
      .setTimestamp();

      


    // Edit the loading message to the embed
    await loadingMsg.edit({ content: '', embeds: [embed] });

  } catch (err) {
    console.error('Handler error:', err);
    try { await message.reply('❌ An error occurred while processing your request.'); } catch {}
  }
});

client.login(process.env.DISCORD_TOKEN);
