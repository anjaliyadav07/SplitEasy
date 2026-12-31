
import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";

function DashboardLayout({
  children,
  onAddExpense,
  userName,
  groupName,
  activePage,
  onNavigate,
}) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#080D0B]">
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
      />

      <main className="min-h-screen pt-24 lg:pl-64 lg:pt-0">
        <div className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-10">
          <DashboardHeader
            onAddExpense={onAddExpense}
            userName={userName}
            groupName={groupName}
          />

          {children}
        </div>
      </main>
    </div>
  );
}

export default DashboardLayout;
