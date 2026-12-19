const statusLabels = new Map([
  ["success", "Berhasil"], ["pending", "Menunggu"], ["failed", "Gagal"], ["cancelled", "Batal"],
  ["active", "Aktif"], ["inactive", "Nonaktif"], ["expired", "Kedaluwarsa"],
]);

const dateTime = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta",
});

export function subscriptionStatus(status: string) {
  return statusLabels.get(status) ?? status;
}

export function subscriptionTime(value: string) {
  return `${dateTime.format(new Date(value))} WIB`;
}
