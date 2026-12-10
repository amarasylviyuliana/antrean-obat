import { query } from './db';
import { findByCode } from './orders';
import { cancelAndSyncTransaction } from './midtrans';
import { PAYMENT_WINDOW_MINUTES } from './payments';
import { sendOrderEmail } from './mailer';

async function sendClaimedAutoCancellationEmail(order) {
  const claim = await query(
    `UPDATE prescriptions SET auto_cancel_email_sent_at = NOW(), updated_at = updated_at
     WHERE id = ? AND auto_cancel_email_sent_at IS NULL AND email IS NOT NULL`,
    [order.id]
  );
  if (!claim.affectedRows) return false;

  const isPickup = order.method === 'PICKUP';
  const sent = await sendOrderEmail(
    order,
    isPickup
      ? `Pesanan ${order.order_code} dibatalkan karena belum diverifikasi`
      : `Pesanan ${order.order_code} dibatalkan karena belum dibayar`,
    isPickup
      ? 'Pesanan ambil di klinik ini dibatalkan otomatis karena belum diverifikasi pada hari pemesanan. Jika masih memerlukan obat, silakan buat pesanan baru.'
      : `Pesanan ini dibatalkan otomatis karena pembayaran tidak diterima dalam batas waktu ${PAYMENT_WINDOW_MINUTES} menit. Tautan pembayaran untuk pesanan ini sudah tidak berlaku. Jika masih memerlukan obat, silakan buat pesanan baru. Untuk informasi, hubungi apotek melalui WhatsApp 0895 4002 000203 dan sebutkan kode pesanan.`,
    { path: '/', linkLabel: 'Buat pesanan baru' }
  );
  if (sent) return true;

  await query(
    `UPDATE prescriptions SET auto_cancel_email_sent_at = NULL, updated_at = updated_at
     WHERE id = ? AND auto_cancel_email_sent_at IS NOT NULL`,
    [order.id]
  );
  return false;
}

export async function expireOrders() {
  let autoCancelled = 0;
  let cancellationEmailsSent = 0;
  const overdue = await query(
    `SELECT * FROM prescriptions
     WHERE method = 'DELIVERY' AND status IN ('MENUNGGU_VERIFIKASI', 'DIPROSES_DIRACIK')
       AND payment_status <> 'PAID' AND payment_expires_at <= NOW()
     ORDER BY payment_expires_at ASC LIMIT 100`
  );

  for (const candidate of overdue) {
    let order = candidate;
    if (candidate.midtrans_order_id && candidate.payment_status === 'PENDING') {
      try {
        await cancelAndSyncTransaction(candidate.midtrans_order_id);
        order = await findByCode(candidate.order_code);
      } catch (error) {
        console.error(`[expireOrders] Gagal membatalkan transaksi ${candidate.order_code}:`, error);
        order = await findByCode(candidate.order_code);
      }
    }

    if (!order || order.payment_status === 'PAID') continue;

    const result = await query(
      `UPDATE prescriptions SET status = 'DIBATALKAN', cancellation_reason = 'Pembayaran ongkir tidak diterima sebelum batas waktu.',
         payment_status = 'EXPIRED', snap_token = NULL, auto_cancelled_at = COALESCE(auto_cancelled_at, NOW())
       WHERE id = ? AND method = 'DELIVERY' AND status IN ('MENUNGGU_VERIFIKASI', 'DIPROSES_DIRACIK')
         AND payment_status <> 'PAID' AND payment_expires_at <= NOW()`,
      [order.id]
    );
    if (result.affectedRows) autoCancelled++;
  }

  const stalePickupOrders = await query(
    `UPDATE prescriptions
     SET status = 'DIBATALKAN',
         cancellation_reason = 'Pesanan tidak diverifikasi pada hari pemesanan.',
         auto_cancelled_at = COALESCE(auto_cancelled_at, NOW())
     WHERE method = 'PICKUP' AND status = 'MENUNGGU_VERIFIKASI'
       AND created_at < CURDATE()
     ORDER BY created_at ASC LIMIT 100`
  );
  autoCancelled += stalePickupOrders.affectedRows;

  const cancelledOrders = await query(
    `SELECT * FROM prescriptions
     WHERE auto_cancelled_at IS NOT NULL AND auto_cancel_email_sent_at IS NULL
       AND email IS NOT NULL
     ORDER BY auto_cancelled_at ASC LIMIT 100`
  );
  for (const order of cancelledOrders) {
    if (await sendClaimedAutoCancellationEmail(order)) cancellationEmailsSent++;
  }

  return { autoCancelled, cancellationEmailsSent };
}
