import AccountantDashboard from "./accountant-page";
import CustomerDashboard from "./customer-page";
import ManagerDashboard from "./manager-page";

export default async function Page({
  params,
}: {
  params: Promise<{ role: string }>;
}) {
  const { role } = await params;
  if (role === "manager") {
    return <ManagerDashboard />;
  } else if (role === "accountant") {
    return <AccountantDashboard />;
  } else if (role === "customer") {
    return <CustomerDashboard />;
  }
}
