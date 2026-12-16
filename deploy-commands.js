require('dotenv').config();
const { REST, Routes, SlashCommandBuilder, InteractionContextType } = require('discord.js');

const commands = [
  new SlashCommandBuilder()
    .setName('anonim')
    .setDescription('Kirim pesan anonim ke DM seseorang')
    .setContexts(InteractionContextType.Guild)
    .addUserOption(o => o.setName('akun').setDescription('Akun penerima').setRequired(true))
    .addStringOption(o => o.setName('pesan').setDescription('Isi pesan').setRequired(true).setMaxLength(1500)),
].map(c => c.toJSON());

const rest = new REST().setToken(process.env.DISCORD_TOKEN);
rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), { body: commands })
  .then(() => console.log('Perintah /anonim berhasil didaftarkan.'))
  .catch(err => { console.error(err); process.exit(1); });
