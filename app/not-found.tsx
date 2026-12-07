import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-6 text-center text-foreground">
      <section className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-sm">
        <p className="text-sm font-semibold text-primary">PiLegacy</p>
        <h1 className="mt-2 text-2xl font-bold">Trang không tồn tại</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Đường dẫn này không hợp lệ hoặc trang đã được chuyển đi.</p>
        <Link href="/" className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground">Về trang chủ</Link>
      </section>
    </main>
  );
}
