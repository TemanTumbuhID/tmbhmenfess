require('dotenv').config();
const crypto = require('node:crypto');
const { Client, GatewayIntentBits, Events, EmbedBuilder, MessageFlags } = require('discord.js');
const { siapkanHeader, tambahBaris, ubahStatus } = require('./sheets');

const CATAT_PENGIRIM = process.env.CATAT_PENGIRIM !== 'false';
const COOLDOWN_MS = Number(process.env.COOLDOWN_DETIK || 60) * 1000;
const terakhirKirim = new Map();

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, c => console.log(`Bot aktif sebagai ${c.user.tag}`));

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== 'anonim') return;

  const balas = content => interaction.editReply({ content });
  try {
    // ephemeral: hanya pengirim yang melihat, jadi identitasnya tidak bocor di channel
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const penerima = interaction.options.getUser('akun', true);
    const pesan = interaction.options.getString('pesan', true).trim();
    const pengirim = interaction.user;

    if (penerima.bot) return await balas('Tidak bisa mengirim pesan ke bot.');
    if (!pesan) return await balas('Pesan tidak boleh kosong.');

    const sisa = COOLDOWN_MS - (Date.now() - (terakhirKirim.get(pengirim.id) || 0));
    if (sisa > 0) return await balas(`Tunggu ${Math.ceil(sisa / 1000)} detik sebelum mengirim lagi.`);
    terakhirKirim.set(pengirim.id, Date.now());

    const idPesan = crypto.randomBytes(4).toString('hex').toUpperCase();
    const waktu = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' });

    // Catat dulu, supaya tidak ada pesan terkirim tanpa jejak
    const baris = await tambahBaris([
      waktu, idPesan, penerima.username, penerima.id, pesan, 'DIPROSES',
      CATAT_PENGIRIM ? pengirim.username : '-',
      CATAT_PENGIRIM ? pengirim.id : '-',
    ]);

    const embed = new EmbedBuilder()
      .setTitle('💌 Kamu dapat pesan anonim')
      .setDescription(pesan)
      .setFooter({ text: `ID: ${idPesan} • Pesan tidak pantas? Laporkan ID ini ke admin.` })
      .setTimestamp();

    let status = 'TERKIRIM';
    try {
      await penerima.send({ embeds: [embed], allowedMentions: { parse: [] } });
    } catch (err) {
      console.error('Gagal DM:', err.message);
      status = 'GAGAL';
    }

    await ubahStatus(baris, status).catch(err => console.error('Gagal update status:', err.message));

    const catatan = CATAT_PENGIRIM
      ? 'Penerima tidak tahu siapa kamu, tapi admin bisa melihatnya untuk moderasi.'
      : 'Identitasmu tidak dicatat.';
    await balas(status === 'TERKIRIM'
      ? `✅ Pesan terkirim. ${catatan}`
      : '❌ DM gagal dikirim. Kemungkinan penerima menutup DM dari anggota server.');
  } catch (err) {
    console.error(err);
    await balas('⚠️ Terjadi kesalahan. Coba lagi atau hubungi admin.').catch(() => {});
  }
});

siapkanHeader()
  .then(() => client.login(process.env.DISCORD_TOKEN))
  .catch(err => { console.error('Gagal memulai:', err.message); process.exit(1); });
