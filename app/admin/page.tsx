import { redirect } from "next/navigation";
import { verifyAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function AdminDashboard() {
  if (!(await verifyAdmin())) redirect("/admin/login");

  const [
    scans,
    users,
    totalScans,
    clean,
    exposed,
    totalUsers,
    latestScan,
    latestUser,
  ] = await Promise.all([
    prisma.scan.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.scan.count(),
    prisma.scan.count({ where: { status: "CLEAN" } }),
    prisma.scan.count({ where: { status: "FOUND" } }),
    prisma.user.count(),
    prisma.scan.findFirst({ orderBy: { createdAt: "desc" } }),
    prisma.user.findFirst({ orderBy: { createdAt: "desc" } }),
  ]);

  const totalRecords = totalScans + totalUsers;

  const stats = [
    { label: "Total Scans", value: totalScans },
    { label: "Clean Scans", value: clean },
    { label: "Exposed Scans", value: exposed },
    { label: "Registered Users", value: totalUsers },
    { label: "Database Records", value: totalRecords },
    { label: "Database Tables", value: 2 },
  ];

  const tables = [
    { name: "Scan", records: totalScans, description: "Email scan history, status and breach metadata" },
    { name: "User", records: totalUsers, description: "User accounts, roles and account timestamps" },
  ];

  return (
    <main className="min-h-screen bg-[#080d18] p-5 text-white md:p-10">
      <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-cyan-400">BREACHX ADMIN</h1>
          <p className="mt-2 text-sm text-slate-400">
            Private Security & Database Control Center
          </p>
        </div>
        <form action="/api/admin/logout" method="POST">
          <button className="rounded-lg border border-red-500/50 px-5 py-2 text-red-400 hover:bg-red-500/10">
            Logout
          </button>
        </form>
      </header>

      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold">Database Overview</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((item) => (
            <div key={item.label} className="rounded-xl border border-slate-700 bg-[#101827] p-6">
              <p className="text-sm text-slate-400">{item.label}</p>
              <p className="mt-3 text-3xl font-bold">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold">Database Tables</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {tables.map((table) => (
            <div key={table.name} className="rounded-xl border border-slate-700 bg-[#101827] p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-cyan-400">{table.name}</h3>
                <span className="rounded-lg bg-cyan-500/10 px-3 py-1 text-cyan-300">
                  {table.records} records
                </span>
              </div>
              <p className="mt-3 text-sm text-slate-400">{table.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-10 overflow-hidden rounded-xl border border-slate-700 bg-[#101827]">
        <div className="border-b border-slate-700 p-5">
          <h2 className="text-xl font-semibold">Email Scan History</h2>
          <p className="mt-1 text-sm text-slate-400">
            Latest 100 records · Passwords are never stored
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#172235] text-slate-300">
              <tr>
                <th className="p-4">Email</th>
                <th className="p-4">Records</th>
                <th className="p-4">Status</th>
                <th className="p-4">Sources</th>
                <th className="p-4">Scan Date</th>
              </tr>
            </thead>
            <tbody>
              {scans.map((scan) => (
                <tr key={scan.id} className="border-t border-slate-800">
                  <td className="p-4">{scan.email}</td>
                  <td className="p-4">{scan.breachCount}</td>
                  <td className={`p-4 font-semibold ${scan.status === "CLEAN" ? "text-emerald-400" : "text-red-400"}`}>
                    {scan.status}
                  </td>
                  <td className="max-w-xs break-words p-4 text-slate-400">
                    {scan.sources ? JSON.stringify(scan.sources) : "None"}
                  </td>
                  <td className="whitespace-nowrap p-4 text-slate-400">
                    {scan.createdAt.toLocaleString()}
                  </td>
                </tr>
              ))}
              {scans.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-slate-400">No scan records yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mb-10 overflow-hidden rounded-xl border border-slate-700 bg-[#101827]">
        <div className="border-b border-slate-700 p-5">
          <h2 className="text-xl font-semibold">Registered Users</h2>
          <p className="mt-1 text-sm text-slate-400">
            Latest 100 accounts · Password hashes are hidden
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#172235] text-slate-300">
              <tr>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Created</th>
                <th className="p-4">Updated</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-slate-800">
                  <td className="p-4">{user.email}</td>
                  <td className="p-4 text-cyan-300">{user.role}</td>
                  <td className="whitespace-nowrap p-4 text-slate-400">{user.createdAt.toLocaleString()}</td>
                  <td className="whitespace-nowrap p-4 text-slate-400">{user.updatedAt.toLocaleString()}</td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan={4} className="p-8 text-center text-slate-400">No registered users yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mb-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-700 bg-[#101827] p-5">
          <h3 className="font-semibold text-cyan-400">Latest Scan</h3>
          <p className="mt-3 text-sm text-slate-300">{latestScan?.email ?? "No scans yet"}</p>
          <p className="mt-2 text-xs text-slate-500">
            {latestScan ? latestScan.createdAt.toLocaleString() : "No activity"}
          </p>
        </div>
        <div className="rounded-xl border border-slate-700 bg-[#101827] p-5">
          <h3 className="font-semibold text-cyan-400">Latest User</h3>
          <p className="mt-3 text-sm text-slate-300">{latestUser?.email ?? "No users yet"}</p>
          <p className="mt-2 text-xs text-slate-500">
            {latestUser ? latestUser.createdAt.toLocaleString() : "No activity"}
          </p>
        </div>
      </section>

      <p className="mt-8 text-center text-xs text-slate-600">
        BREACHX SECURITY INTELLIGENCE · AUTHORIZED ADMIN
      </p>
    </main>
  );
}
