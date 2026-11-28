import { MobileHeader, Sidebar } from "@/components/app/sidebar";

// Authenticated app shell. Access is enforced in proxy.ts.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex h-svh overflow-hidden">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader />
        {children}
      </div>
    </div>
  );
}
